import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import * as bip39 from '@scure/bip39';
import { wordlist as bip39Wordlist } from '@scure/bip39/wordlists/english.js';
import {
  SLIP39_WORD_LIST,
  BIP39_WORD_LIST,
  validateBip39Mnemonic,
  generateBip39Mnemonic,
  bip39ToSlip39,
  slip39ToBip39,
  pruneSlip39Shares,
  decodeShareMetadata,
  validateSlip39Word,
  validateBip39Word,
  validateSlip39Mnemonic,
  attemptCorrectSlip39Mnemonic,
} from './slip39Service';

// ---------------------------------------------------------------------------
// Fixtures & arbitraries
// ---------------------------------------------------------------------------

// Standard BIP-39 test vector (valid 12-word mnemonic).
const VECTOR = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

const entropyArb = fc.uint8Array({ minLength: 16, maxLength: 16 });
const mnemonicArb = entropyArb.map(bytes => bip39.entropyToMnemonic(bytes, bip39Wordlist));

// SLIP-39 only accepts printable ASCII passphrases (code points 32-126).
const passphraseArb = fc
  .array(fc.integer({ min: 32, max: 126 }), { maxLength: 12 })
  .map(codes => codes.map(c => String.fromCharCode(c)).join(''));

const arbitraryTextArb = fc.string();

function words(phrase: string): string[] {
  return phrase.split(' ');
}

function normalize(phrase: string): string {
  return phrase.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** Split VECTOR into `[threshold, count]` shares and return them. */
function splitShares(threshold = 2, count = 3, passphrase = ''): string[] {
  return bip39ToSlip39(VECTOR, passphrase, 1, [[threshold, count, 'Group']]);
}

// ---------------------------------------------------------------------------
// Wordlist exports
// ---------------------------------------------------------------------------

describe('wordlists', () => {
  it('exposes the full 1024-word SLIP-39 list and 2048-word BIP-39 list', () => {
    expect(SLIP39_WORD_LIST).toHaveLength(1024);
    expect(BIP39_WORD_LIST).toHaveLength(2048);
    expect(new Set(SLIP39_WORD_LIST).size).toBe(1024);
    expect(new Set(BIP39_WORD_LIST).size).toBe(2048);
  });
});

// ---------------------------------------------------------------------------
// validateBip39Mnemonic
// ---------------------------------------------------------------------------

describe('validateBip39Mnemonic', () => {
  it('accepts the standard test vector', () => {
    expect(validateBip39Mnemonic(VECTOR)).toBe(true);
  });

  it('accepts a freshly generated mnemonic', () => {
    expect(validateBip39Mnemonic(generateBip39Mnemonic())).toBe(true);
  });

  it('normalizes uppercase, mixed case and extra whitespace', () => {
    const messy = `  ${VECTOR.toUpperCase()}  `.replace(/ /g, '   ');
    expect(validateBip39Mnemonic(messy)).toBe(true);
    expect(validateBip39Mnemonic(`\t${words(VECTOR).join('\n')}\n`)).toBe(true);
  });

  it('rejects wrong word counts', () => {
    const twelve = words(VECTOR);
    expect(validateBip39Mnemonic('')).toBe(false);
    expect(validateBip39Mnemonic(twelve.slice(0, 11).join(' '))).toBe(false);
    expect(validateBip39Mnemonic([...twelve, 'abandon'].join(' '))).toBe(false);
    expect(validateBip39Mnemonic('abandon abandon abandon')).toBe(false);
  });

  it('rejects an unknown word', () => {
    const twelve = words(VECTOR);
    twelve[11] = 'notaword';
    expect(validateBip39Mnemonic(twelve.join(' '))).toBe(false);
  });

  it('rejects a correct-word-count phrase with a bad checksum', () => {
    expect(validateBip39Mnemonic('abandon '.repeat(12).trim())).toBe(false);
  });

  it('never throws and always returns a boolean for arbitrary input', () => {
    fc.assert(
      fc.property(arbitraryTextArb, text => {
        const result = validateBip39Mnemonic(text);
        return typeof result === 'boolean';
      }),
      { numRuns: 200 },
    );
  });

  it('accepts every mnemonic derived from 16 random bytes', () => {
    fc.assert(
      fc.property(mnemonicArb, mnemonic => {
        return mnemonic.split(' ').length === 12 && validateBip39Mnemonic(mnemonic);
      }),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// generateBip39Mnemonic
// ---------------------------------------------------------------------------

describe('generateBip39Mnemonic', () => {
  it('returns 12 words that all belong to the BIP-39 wordlist', () => {
    const mnemonic = generateBip39Mnemonic();
    const w = words(mnemonic);
    expect(w).toHaveLength(12);
    for (const word of w) expect(BIP39_WORD_LIST).toContain(word);
    expect(validateBip39Mnemonic(mnemonic)).toBe(true);
  });

  it('produces different phrases on consecutive calls', () => {
    const a = generateBip39Mnemonic();
    const b = generateBip39Mnemonic();
    // Collision probability is 2^-128; if this ever fails, the RNG is broken.
    expect(a).not.toBe(b);
  });

  it('always generates a valid mnemonic', () => {
    fc.assert(
      fc.property(fc.constant(null), () => validateBip39Mnemonic(generateBip39Mnemonic())),
      { numRuns: 25 },
    );
  });
});

// ---------------------------------------------------------------------------
// bip39ToSlip39
// ---------------------------------------------------------------------------

describe('bip39ToSlip39', () => {
  it('produces a single 20-word share by default', () => {
    const shares = bip39ToSlip39(VECTOR);
    expect(shares).toHaveLength(1);
    expect(words(shares[0])).toHaveLength(20);
    expect(validateSlip39Mnemonic(shares[0])).toBe(true);

    const meta = decodeShareMetadata(shares[0])!;
    expect(meta.groupCount).toBe(1);
    expect(meta.groupThreshold).toBe(1);
    expect(meta.memberThreshold).toBe(1);
    expect(meta.memberIndex).toBe(0);
    expect(meta.groupIndex).toBe(0);
  });

  it('splits into the requested number of shares for a [2,3] simple split', () => {
    const shares = splitShares(2, 3);
    expect(shares).toHaveLength(3);
    for (const share of shares) {
      expect(words(share)).toHaveLength(20);
      expect(validateSlip39Mnemonic(share)).toBe(true);
    }
    const metas = shares.map(s => decodeShareMetadata(s)!);
    expect(metas.every(m => m.memberThreshold === 2)).toBe(true);
    expect(metas.every(m => m.groupCount === 1 && m.groupThreshold === 1)).toBe(true);
    expect(metas.map(m => m.memberIndex).sort()).toEqual([0, 1, 2]);
    // All shares belong to the same backup.
    expect(new Set(metas.map(m => m.identifier)).size).toBe(1);
  });

  it('supports a multi-group configuration', () => {
    const shares = bip39ToSlip39(
      VECTOR,
      '',
      2,
      [
        [2, 3, 'Family'],
        [1, 1, 'Safe'],
      ],
    );
    expect(shares).toHaveLength(4);

    const metas = shares.map(s => decodeShareMetadata(s)!);
    expect(metas.every(m => m.groupCount === 2)).toBe(true);
    expect(metas.every(m => m.groupThreshold === 2)).toBe(true);
    expect(new Set(metas.map(m => m.groupIndex))).toEqual(new Set([0, 1]));
    // Group 0 contributes 3 members, group 1 contributes 1.
    expect(metas.filter(m => m.groupIndex === 0)).toHaveLength(3);
    expect(metas.filter(m => m.groupIndex === 1)).toHaveLength(1);
    expect(new Set(metas.map(m => m.identifier)).size).toBe(1);
  });

  it('round-trips through a passphrase', () => {
    const passphrase = 'correct horse battery staple';
    const shares = splitShares(2, 3, passphrase);
    expect(slip39ToBip39(shares.slice(0, 2), passphrase)).toBe(VECTOR);
  });

  it('throws for an invalid BIP-39 mnemonic', () => {
    expect(() => bip39ToSlip39('not a valid mnemonic')).toThrow(/Invalid BIP-39/i);
    expect(() => bip39ToSlip39('abandon '.repeat(11).trim())).toThrow(/Invalid BIP-39/i);
  });

  it('throws when a group requests multiple members with member threshold 1', () => {
    // SLIP-39 explicitly forbids creating multiple member shares with threshold 1.
    expect(() => bip39ToSlip39(VECTOR, '', 1, [[1, 3, 'Bad']])).toThrow(/member threshold 1/i);
  });

  it('throws when the group threshold exceeds the number of groups', () => {
    expect(() => bip39ToSlip39(VECTOR, '', 3, [[1, 1, 'A'], [1, 1, 'B']])).toThrow(
      /must not exceed the number of groups/i,
    );
  });

  it('always emits valid SLIP-39 shares for arbitrary valid mnemonics', () => {
    fc.assert(
      fc.property(mnemonicArb, mnemonic => {
        const shares = bip39ToSlip39(mnemonic, '', 1, [[2, 3, 'G']]);
        return (
          shares.length === 3 &&
          shares.every(s => words(s).length === 20 && validateSlip39Mnemonic(s))
        );
      }),
      { numRuns: 20 },
    );
  });
});

// ---------------------------------------------------------------------------
// slip39ToBip39
// ---------------------------------------------------------------------------

describe('slip39ToBip39', () => {
  it('recovers the original mnemonic from exactly the threshold number of shares', () => {
    const shares = splitShares(2, 3);
    expect(slip39ToBip39([shares[0], shares[1]])).toBe(VECTOR);
  });

  it('recovers when shares are supplied out of order', () => {
    const shares = splitShares(2, 3);
    expect(slip39ToBip39([shares[2], shares[0]])).toBe(VECTOR);
  });

  it('recovers when more shares than needed are supplied', () => {
    const shares = splitShares(2, 3);
    expect(slip39ToBip39([...shares].reverse())).toBe(VECTOR);
  });

  it('recovers from a single default share', () => {
    expect(slip39ToBip39(bip39ToSlip39(VECTOR))).toBe(VECTOR);
  });

  it('recovers a multi-group split', () => {
    const shares = bip39ToSlip39(VECTOR, '', 2, [
      [2, 3, 'Family'],
      [1, 1, 'Safe'],
    ]);
    const family = shares.filter(s => decodeShareMetadata(s)!.groupIndex === 0);
    const safe = shares.filter(s => decodeShareMetadata(s)!.groupIndex === 1);
    expect(slip39ToBip39([family[0], family[1], safe[0]])).toBe(VECTOR);
  });

  it('throws when no shares are supplied', () => {
    expect(() => slip39ToBip39([])).toThrow(/No shares/i);
    expect(() => slip39ToBip39(undefined as unknown as string[])).toThrow(/No shares/i);
  });

  it('throws when only one share of a 2-of-3 split is supplied', () => {
    const shares = splitShares(2, 3);
    expect(() => slip39ToBip39([shares[0]])).toThrow();
  });

  it('documents the library behaviour: a wrong passphrase never throws, it yields different entropy', () => {
    // SLIP-39 carries no passphrase authenticator (the shared-secret digest only
    // covers the *encrypted* secret), so decryption with a wrong passphrase
    // silently succeeds and returns unrelated entropy. Regression guard for the
    // single-group case...
    const shares = splitShares(2, 3, 'right-passphrase');
    const recovered = slip39ToBip39([shares[0], shares[1]], 'wrong-passphrase');
    expect(recovered).not.toBe(VECTOR);
    expect(validateBip39Mnemonic(recovered)).toBe(true);

    // ...and for a multi-group split with group threshold 2 as well.
    const multi = bip39ToSlip39(VECTOR, 'right-passphrase', 2, [
      [2, 3, 'A'],
      [1, 1, 'B'],
    ]);
    const groupA = multi.filter(s => decodeShareMetadata(s)!.groupIndex === 0);
    const groupB = multi.filter(s => decodeShareMetadata(s)!.groupIndex === 1);
    const otherRecovered = slip39ToBip39([groupA[0], groupA[1], groupB[0]], 'wrong-passphrase');
    expect(otherRecovered).not.toBe(VECTOR);
    expect(validateBip39Mnemonic(otherRecovered)).toBe(true);
  });

  it('round-trips arbitrary entropy and printable ASCII passphrases', () => {
    fc.assert(
      fc.property(mnemonicArb, passphraseArb, (mnemonic, passphrase) => {
        const shares = bip39ToSlip39(mnemonic, passphrase, 1, [[2, 3, 'G']]);
        const recovered = slip39ToBip39(shares.slice(0, 2), passphrase);
        return recovered === mnemonic;
      }),
      { numRuns: 20 },
    );
  });

  it('accepts shares with uppercase letters and extra whitespace', () => {
    const shares = splitShares(2, 3);
    const messy = shares
      .slice(0, 2)
      .map(s => `  ${s.toUpperCase().replace(/ /g, '  ')}  `);
    expect(slip39ToBip39(messy)).toBe(VECTOR);
  });
});

// ---------------------------------------------------------------------------
// pruneSlip39Shares
// ---------------------------------------------------------------------------

describe('pruneSlip39Shares', () => {
  it('returns [] for empty or undefined input', () => {
    expect(pruneSlip39Shares([])).toEqual([]);
    expect(pruneSlip39Shares(undefined as unknown as string[])).toEqual([]);
    expect(pruneSlip39Shares(null as unknown as string[])).toEqual([]);
  });

  it('returns the original input unchanged when every share is invalid', () => {
    const input = ['garbage', '', 'one two three'];
    const result = pruneSlip39Shares(input);
    expect(result).toBe(input);
  });

  it('deduplicates identical shares', () => {
    const shares = splitShares(2, 3);
    const result = pruneSlip39Shares([shares[0], shares[0], shares[1]]);
    expect(result).toHaveLength(2);
    expect(new Set(result).size).toBe(2);
    expect(slip39ToBip39(result)).toBe(VECTOR);
  });

  it('returns a minimal sufficient subset when every share is supplied', () => {
    const shares = splitShares(2, 3);
    const result = pruneSlip39Shares(shares);
    expect(result).toHaveLength(2);
    expect(result.every(s => shares.includes(s))).toBe(true);
    expect(slip39ToBip39(result)).toBe(VECTOR);
  });

  it('returns the original input when there are not enough shares', () => {
    const shares = splitShares(2, 3);
    const input = [shares[0]];
    const result = pruneSlip39Shares(input);
    expect(result).toBe(input);
  });

  it('drops incomplete groups when one complete group is sufficient', () => {
    const shares = bip39ToSlip39(VECTOR, '', 1, [
      [1, 1, 'A'],
      [2, 3, 'B'],
    ]);
    const groupA = shares.filter(s => decodeShareMetadata(s)!.groupIndex === 0);
    const groupB = shares.filter(s => decodeShareMetadata(s)!.groupIndex === 1);
    const result = pruneSlip39Shares([groupA[0], groupB[0]]);
    expect(result).toEqual([groupA[0]]);
    expect(slip39ToBip39(result)).toBe(VECTOR);
  });

  it('keeps only the first required groups when surplus groups exist', () => {
    const shares = bip39ToSlip39(VECTOR, '', 1, [
      [1, 1, 'A'],
      [1, 1, 'B'],
      [1, 1, 'C'],
    ]);
    const result = pruneSlip39Shares(shares);
    expect(result).toHaveLength(1);
    expect(slip39ToBip39(result)).toBe(VECTOR);
  });

  it('requires every group when the group threshold demands it', () => {
    const shares = bip39ToSlip39(VECTOR, '', 2, [
      [2, 3, 'A'],
      [1, 1, 'B'],
    ]);
    const groupA = shares.filter(s => decodeShareMetadata(s)!.groupIndex === 0);
    const groupB = shares.filter(s => decodeShareMetadata(s)!.groupIndex === 1);

    // Only one group completed -> not enough, original input preserved.
    const incomplete = pruneSlip39Shares([groupA[0], groupA[1], groupB[0]]);
    expect(incomplete).toEqual([groupA[0], groupA[1], groupB[0]]);

    // A second group is required as well: with just group A the result is the input.
    const onlyA = [groupA[0], groupA[1], groupA[2]];
    expect(pruneSlip39Shares(onlyA)).toBe(onlyA);
  });

  it('normalizes case/whitespace before deduplicating', () => {
    const shares = splitShares(2, 3);
    const first = `  ${shares[0].toUpperCase()}  `;
    const result = pruneSlip39Shares([first, shares[0], shares[1]]);
    expect(result).toHaveLength(2);
    expect(result.every(s => s === normalize(s))).toBe(true);
    expect(slip39ToBip39(result)).toBe(VECTOR);
  });

  it('never throws on arbitrary input', () => {
    fc.assert(
      fc.property(fc.array(arbitraryTextArb, { maxLength: 5 }), list => {
        const result = pruneSlip39Shares(list);
        return Array.isArray(result);
      }),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// decodeShareMetadata
// ---------------------------------------------------------------------------

describe('decodeShareMetadata', () => {
  it('returns null for fewer than 20 words', () => {
    expect(decodeShareMetadata('')).toBeNull();
    expect(decodeShareMetadata(words(splitShares(2, 3)[0]).slice(0, 19).join(' '))).toBeNull();
  });

  it('returns null when any word is not in the SLIP-39 wordlist', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    w[10] = 'zzzznotaword';
    expect(decodeShareMetadata(w.join(' '))).toBeNull();
  });

  it('decodes sane metadata from a real share', () => {
    const meta = decodeShareMetadata(splitShares(2, 3)[0])!;
    expect(meta).not.toBeNull();
    expect(meta.identifier).toBeGreaterThanOrEqual(0);
    expect(meta.identifier).toBeLessThan(1 << 15);
    expect([0, 1]).toContain(meta.extendableBackupFlag);
    expect(meta.iterationExponent).toBeGreaterThanOrEqual(0);
    expect(meta.iterationExponent).toBeLessThanOrEqual(15);
    expect(meta.groupThreshold).toBeGreaterThanOrEqual(1);
    expect(meta.groupCount).toBeGreaterThanOrEqual(meta.groupThreshold);
    expect(meta.groupIndex).toBeGreaterThanOrEqual(0);
    expect(meta.groupIndex).toBeLessThan(meta.groupCount);
    expect(meta.memberThreshold).toBeGreaterThanOrEqual(1);
    expect(meta.memberIndex).toBeGreaterThanOrEqual(0);
    expect(meta.memberIndex).toBeLessThan(16);
  });

  it('decodes group/member indices consistently for a multi-group split', () => {
    const shares = bip39ToSlip39(VECTOR, '', 2, [
      [2, 3, 'A'],
      [1, 1, 'B'],
    ]);
    const metas = shares.map(s => decodeShareMetadata(s)!);
    expect(metas.every(m => m.groupCount === 2 && m.groupThreshold === 2)).toBe(true);
    expect(metas.filter(m => m.groupIndex === 0).map(m => m.memberIndex).sort()).toEqual([0, 1, 2]);
    expect(metas.filter(m => m.groupIndex === 1).map(m => m.memberIndex)).toEqual([0]);
  });

  it('tolerates uppercase input and extra whitespace', () => {
    const share = splitShares(2, 3)[0];
    const messy = `  ${share.toUpperCase().replace(/ /g, '\t ')}  `;
    expect(decodeShareMetadata(messy)).toEqual(decodeShareMetadata(share));
  });

  it('never throws on arbitrary input', () => {
    fc.assert(
      fc.property(arbitraryTextArb, text => {
        const result = decodeShareMetadata(text);
        return result === null || typeof result.identifier === 'number';
      }),
      { numRuns: 200 },
    );
  });
});

// ---------------------------------------------------------------------------
// validateSlip39Word / validateBip39Word
// ---------------------------------------------------------------------------

describe('validateSlip39Word', () => {
  it('accepts real SLIP-39 words', () => {
    for (const word of SLIP39_WORD_LIST.slice(0, 5)) {
      expect(validateSlip39Word(word)).toBe(true);
    }
  });

  it('normalizes case and surrounding whitespace', () => {
    const word = SLIP39_WORD_LIST[100];
    expect(validateSlip39Word(word.toUpperCase())).toBe(true);
    expect(validateSlip39Word(`  ${word}  `)).toBe(true);
  });

  it('rejects unknown and empty words', () => {
    expect(validateSlip39Word('zzzz')).toBe(false);
    expect(validateSlip39Word('')).toBe(false);
    expect(validateSlip39Word('  ')).toBe(false);
  });

  it('never throws on arbitrary input', () => {
    fc.assert(
      fc.property(arbitraryTextArb, text => typeof validateSlip39Word(text) === 'boolean'),
      { numRuns: 100 },
    );
  });
});

describe('validateBip39Word', () => {
  it('accepts real BIP-39 words, with case/whitespace normalization', () => {
    for (const word of BIP39_WORD_LIST.slice(0, 5)) {
      expect(validateBip39Word(word)).toBe(true);
      expect(validateBip39Word(word.toUpperCase())).toBe(true);
      expect(validateBip39Word(`  ${word}  `)).toBe(true);
    }
  });

  it('rejects unknown and empty words', () => {
    expect(validateBip39Word('zzzz')).toBe(false);
    expect(validateBip39Word('')).toBe(false);
  });

  it('never throws on arbitrary input', () => {
    fc.assert(
      fc.property(arbitraryTextArb, text => typeof validateBip39Word(text) === 'boolean'),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// validateSlip39Mnemonic
// ---------------------------------------------------------------------------

describe('validateSlip39Mnemonic', () => {
  it('accepts real shares', () => {
    for (const share of splitShares(2, 3)) {
      expect(validateSlip39Mnemonic(share)).toBe(true);
    }
  });

  it('accepts uppercase/whitespace-padded shares', () => {
    const share = splitShares(2, 3)[0];
    expect(validateSlip39Mnemonic(`  ${share.toUpperCase()}  `)).toBe(true);
  });

  it('rejects garbage, short phrases and bad checksums', () => {
    expect(validateSlip39Mnemonic('')).toBe(false);
    expect(validateSlip39Mnemonic('garbage words here')).toBe(false);
    expect(validateSlip39Mnemonic(SLIP39_WORD_LIST.slice(0, 20).join(' '))).toBe(false);
    expect(validateSlip39Mnemonic(SLIP39_WORD_LIST.slice(0, 19).join(' '))).toBe(false);
  });

  it('rejects a valid share with one word replaced', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    w[3] = SLIP39_WORD_LIST.find(x => x !== w[3])!;
    expect(validateSlip39Mnemonic(w.join(' '))).toBe(false);
  });

  it('never throws on arbitrary input', () => {
    fc.assert(
      fc.property(arbitraryTextArb, text => typeof validateSlip39Mnemonic(text) === 'boolean'),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// attemptCorrectSlip39Mnemonic
// ---------------------------------------------------------------------------

describe('attemptCorrectSlip39Mnemonic', () => {
  it('returns null for phrases that are not exactly 20 words', () => {
    const share = splitShares(2, 3)[0];
    expect(attemptCorrectSlip39Mnemonic('')).toBeNull();
    expect(attemptCorrectSlip39Mnemonic(words(share).slice(0, 19).join(' '))).toBeNull();
    expect(attemptCorrectSlip39Mnemonic([...words(share), 'academic'].join(' '))).toBeNull();
  });

  it('returns null when a word is not in the SLIP-39 wordlist', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    w[7] = 'zzzznotaword';
    expect(attemptCorrectSlip39Mnemonic(w.join(' '))).toBeNull();
  });

  it('corrects exactly one substituted word', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    const corruptIndex = 2;
    w[corruptIndex] = SLIP39_WORD_LIST.find(x => x !== w[corruptIndex])!;
    const corrupted = w.join(' ');
    expect(validateSlip39Mnemonic(corrupted)).toBe(false);

    expect(attemptCorrectSlip39Mnemonic(corrupted)).toBe(share);
  });

  it('corrects a corrupted word that sits at the end of the phrase', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    const corruptIndex = w.length - 1;
    w[corruptIndex] = SLIP39_WORD_LIST.find(x => x !== w[corruptIndex])!;

    expect(attemptCorrectSlip39Mnemonic(w.join(' '))).toBe(share);
  });

  it('normalizes case and whitespace when correcting', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    w[1] = SLIP39_WORD_LIST.find(x => x !== w[1])!;
    const messy = `  ${w.join('  ').toUpperCase()}  `;

    expect(attemptCorrectSlip39Mnemonic(messy)).toBe(share);
  });

  it('returns null when no single-word correction is possible', () => {
    const share = splitShares(2, 3)[0];
    const w = words(share);
    // Two independent substitutions: distance 2 from every codeword, and the
    // SLIP-39 Reed-Solomon minimum distance guarantees no distance-1 repair.
    w[4] = SLIP39_WORD_LIST.find(x => x !== w[4])!;
    w[9] = SLIP39_WORD_LIST.find((x, i) => x !== w[9] && i !== 4)!;

    expect(attemptCorrectSlip39Mnemonic(w.join(' '))).toBeNull();
  });
});
