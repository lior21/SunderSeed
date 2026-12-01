import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Recoverer from './Recoverer';
import {
  bip39ToSlip39,
  decodeShareMetadata,
  SLIP39_WORD_LIST,
  validateBip39Mnemonic,
} from '../slip39Service';

const VECTOR = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

/**
 * Generate a 2-of-3 split. When `differentFrom` is given, regenerate until the
 * backup identifier differs so conflict tests never collide by chance.
 */
function makeShares(differentFrom?: string): string[] {
  const otherId = differentFrom ? decodeShareMetadata(differentFrom)!.identifier : undefined;
  let shares = bip39ToSlip39(VECTOR, '', 1, [[2, 3, 'Group']]);
  let attempts = 0;
  while (
    otherId !== undefined &&
    decodeShareMetadata(shares[0])!.identifier === otherId &&
    attempts++ < 10
  ) {
    shares = bip39ToSlip39(VECTOR, '', 1, [[2, 3, 'Group']]);
  }
  return shares;
}

const SHARES = makeShares();
const OTHER_BACKUP = makeShares(SHARES[0]);
const PASSPHRASE = 'correct horse';
const PASS_SHARES = bip39ToSlip39(VECTOR, PASSPHRASE, 1, [[2, 3, 'Group']]);

// --- helpers ---------------------------------------------------------------

function shareInputs(): HTMLInputElement[] {
  return screen.getAllByRole('textbox') as HTMLInputElement[];
}

function enterShare(cardIdx: number, share: string) {
  const inputs = shareInputs();
  fireEvent.paste(inputs[cardIdx * 20], { clipboardData: { getData: () => share } });
}

function addShareButton(): HTMLButtonElement {
  return screen.getByRole('button', { name: /Add Share Mnemonic/i }) as HTMLButtonElement;
}

function recoverButton(): HTMLButtonElement {
  return screen.getByRole('button', { name: /Reconstruct BIP-39 Seed/i }) as HTMLButtonElement;
}

function recoveredWords(dialog: HTMLElement): string[] {
  return Array.from(dialog.querySelectorAll('span.select-all')).map(el =>
    (el.textContent || '').trim(),
  );
}

async function enterTwoShares(user: ReturnType<typeof userEvent.setup>) {
  enterShare(0, SHARES[0]);
  await user.click(addShareButton());
  enterShare(1, SHARES[1]);
  return user;
}

// --- tests -----------------------------------------------------------------

describe('Recoverer', () => {
  it('starts with one empty share card and recovery disabled', () => {
    render(<Recoverer />);

    expect(shareInputs()).toHaveLength(20);
    expect(screen.getByText('SLIP-39 Share #1')).toBeInTheDocument();
    expect(recoverButton()).toBeDisabled();
    expect(screen.getByText('Enter shares to begin')).toBeInTheDocument();
  });

  it('adds a second share card once the current one is filled', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, SHARES[0]);
    expect(shareInputs()).toHaveLength(20);

    await user.click(addShareButton());

    expect(shareInputs()).toHaveLength(40);
    expect(screen.getByText('SLIP-39 Share #2')).toBeInTheDocument();
  });

  it('does not stack empty cards when "Add Share Mnemonic" is clicked on an empty card', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    await user.click(addShareButton());

    // The existing empty card is focused instead of a new one being appended.
    expect(shareInputs()).toHaveLength(20);
    expect(document.activeElement).toBe(shareInputs()[0]);
  });

  it('enables recovery after enough shares and reveals the recovered seed', async () => {
    render(<Recoverer />);

    enterShare(0, SHARES[0]);
    expect(screen.getByText('1 / 2 shares entered')).toBeInTheDocument();
    expect(recoverButton()).toBeDisabled();

    const user = userEvent.setup();
    await user.click(addShareButton());
    enterShare(1, SHARES[1]);

    expect(screen.getByText('2 / 2 shares entered')).toBeInTheDocument();
    expect(screen.getByText('2 / 2 shares')).toBeInTheDocument();
    expect(recoverButton()).toBeEnabled();

    await user.click(recoverButton());

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('BIP-39 Seed Recovered')).toBeInTheDocument();
    expect(recoveredWords(dialog).join(' ')).toBe(VECTOR);
  });

  it('recovers when more shares than required are supplied', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, SHARES[0]);
    await user.click(addShareButton());
    enterShare(1, SHARES[1]);
    await user.click(addShareButton());
    enterShare(2, SHARES[2]);

    expect(recoverButton()).toBeEnabled();
    await user.click(recoverButton());

    const dialog = await screen.findByRole('dialog');
    expect(recoveredWords(dialog).join(' ')).toBe(VECTOR);
  });

  it('closes the recovered-seed modal with Done and Escape', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    await enterTwoShares(user);
    await user.click(recoverButton());
    await screen.findByRole('dialog');

    await user.click(screen.getByRole('button', { name: /^Done$/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(recoverButton());
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('flags a share that belongs to a different backup', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, SHARES[0]);
    await user.click(addShareButton());
    enterShare(1, OTHER_BACKUP[0]);

    expect(await screen.findByText(/Wrong Backup \(ID #\d+ vs #\d+\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Belongs to Backup ID #\d+/i, { selector: 'span' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Conflict in Share #2')).toBeInTheDocument();
    // Only one usable share remains, so recovery must stay disabled.
    expect(recoverButton()).toBeDisabled();
  });

  it('flags a duplicate share', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, SHARES[0]);
    await user.click(addShareButton());
    enterShare(1, SHARES[0]);

    expect(screen.getAllByText(/Duplicate of Share #1/i).length).toBeGreaterThan(0);
    expect(screen.getByText('Duplicate in Share #2')).toBeInTheDocument();
    expect(recoverButton()).toBeDisabled();
  });

  it('reports an invalid share while keeping recovery disabled', async () => {
    render(<Recoverer />);

    // 20 valid SLIP-39 words but an invalid checksum.
    enterShare(0, SLIP39_WORD_LIST.slice(0, 20).join(' '));

    expect(await screen.findByText('Invalid share detected')).toBeInTheDocument();
    expect(recoverButton()).toBeDisabled();
  });

  it('recovers the seed when the correct passphrase is supplied', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, PASS_SHARES[0]);
    await user.click(addShareButton());
    enterShare(1, PASS_SHARES[1]);
    await user.type(
      screen.getByPlaceholderText(/Decryption passphrase/i),
      PASSPHRASE,
    );

    await user.click(recoverButton());

    const dialog = await screen.findByRole('dialog');
    expect(recoveredWords(dialog).join(' ')).toBe(VECTOR);
  });

  it('documents that a wrong passphrase is not detected: it yields a different seed', async () => {
    // SLIP-39 has no passphrase authenticator, so slip39ToBip39 does not throw
    // for a wrong passphrase. The UI therefore shows a modal with unrelated but
    // BIP-39-valid entropy instead of an error. This guards the real behaviour.
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, PASS_SHARES[0]);
    await user.click(addShareButton());
    enterShare(1, PASS_SHARES[1]);
    await user.type(screen.getByPlaceholderText(/Decryption passphrase/i), 'wrong passphrase');

    await user.click(recoverButton());

    const dialog = await screen.findByRole('dialog');
    const words = recoveredWords(dialog).join(' ');
    expect(words).not.toBe(VECTOR);
    expect(validateBip39Mnemonic(words)).toBe(true);
  });

  it('removes a share card with the remove button', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, SHARES[0]);
    await user.click(addShareButton());
    expect(shareInputs()).toHaveLength(40);

    const removeButtons = screen.getAllByRole('button', { name: /Remove share/i });
    await user.click(removeButtons[1]);

    expect(shareInputs()).toHaveLength(20);
    expect(screen.queryByText('SLIP-39 Share #2')).not.toBeInTheDocument();
  });

  it('collapses a valid share card and re-expands it', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    enterShare(0, SHARES[0]);

    const collapse = screen.getByRole('button', { name: /Collapse share/i });
    await user.click(collapse);

    // The card body is hidden with a CSS class (jsdom cannot compute it), but the
    // control flips to "Expand share" and a compact first/last-word preview is
    // rendered, which is the observable collapsed state.
    expect(screen.getByRole('button', { name: /Expand share/i })).toBeInTheDocument();
    expect(screen.getByText('···')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Expand share/i }));

    expect(screen.getByRole('button', { name: /Collapse share/i })).toBeInTheDocument();
    expect(screen.queryByText('···')).not.toBeInTheDocument();
  });

  it('shows a corrected-word notice after auto-fixing a single-word error', async () => {
    const user = userEvent.setup();
    render(<Recoverer />);

    // Corrupt one word of a real share, then enter it.
    const words = SHARES[0].split(' ');
    const replacement = SLIP39_WORD_LIST.find(w => w !== words[2])!;
    words[2] = replacement;
    enterShare(0, words.join(' '));

    const fixButton = await screen.findByRole('button', { name: /Attempt Auto-Fix/i });
    await user.click(fixButton);

    expect(screen.getByText(/auto-corrected/i)).toBeInTheDocument();
    // The corrected phrase is a valid share whose metadata matches the original.
    const inputs = shareInputs();
    expect(inputs.map(i => i.value).join(' ')).toBe(SHARES[0]);
  });
});
