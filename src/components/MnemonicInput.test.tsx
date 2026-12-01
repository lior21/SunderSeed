import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MnemonicInput from './MnemonicInput';

// Deterministic wordlist: no word is a prefix of another, so typing a complete
// word is always an unambiguous match (and triggers auto-advance).
const WORDLIST = [
  'alpha',
  'bravo',
  'charlie',
  'delta',
  'echo',
  'foxtrot',
  'golf',
  'hotel',
  'india',
  'juliet',
  'kilo',
  'lima',
];

interface HarnessProps {
  wordCount?: number;
  wordlist?: string[];
  onValidatePhrase?: (phrase: string) => boolean;
  onNext?: () => void;
  autoFocus?: boolean;
}

function Harness({
  wordCount = 12,
  wordlist = WORDLIST,
  onValidatePhrase,
  onNext,
  autoFocus,
}: HarnessProps) {
  const [words, setWords] = useState<string[]>([]);
  return (
    <MnemonicInput
      wordCount={wordCount}
      wordlist={wordlist}
      words={words}
      onChange={setWords}
      onValidatePhrase={onValidatePhrase}
      onNext={onNext}
      autoFocus={autoFocus}
    />
  );
}

function getInputs(): HTMLInputElement[] {
  return screen.getAllByRole('textbox') as HTMLInputElement[];
}

function pasteText(input: HTMLInputElement, text: string) {
  fireEvent.paste(input, { clipboardData: { getData: () => text } });
}

describe('MnemonicInput', () => {
  it('renders one labelled input per word', () => {
    render(<Harness wordCount={12} />);
    const inputs = getInputs();
    expect(inputs).toHaveLength(12);
    expect(screen.getByText('Word 1')).toBeInTheDocument();
    expect(screen.getByText('Word 12')).toBeInTheDocument();
    for (const input of inputs) {
      expect(input).toHaveAttribute('placeholder', '---');
      expect(input).toHaveAttribute('autocomplete', 'off');
    }
  });

  it('honours the word count prop', () => {
    render(<Harness wordCount={20} />);
    expect(getInputs()).toHaveLength(20);
    expect(screen.getByText('Word 20')).toBeInTheDocument();
  });

  it('auto-advances when a complete, unambiguous word is typed', async () => {
    const user = userEvent.setup();
    render(<Harness wordCount={12} />);
    const inputs = getInputs();

    await user.click(inputs[0]);
    await user.type(inputs[0], 'bravo');

    expect(inputs[0].value).toBe('bravo');
    expect(document.activeElement).toBe(inputs[1]);
  });

  it('shows suggestions for a prefix and fills the word when one is picked', async () => {
    const user = userEvent.setup();
    render(<Harness wordCount={12} />);
    const inputs = getInputs();

    await user.click(inputs[0]);
    await user.type(inputs[0], 'ch');

    const option = await screen.findByRole('button', { name: 'charlie' });
    expect(option).toBeInTheDocument();

    await user.click(option);

    expect(inputs[0].value).toBe('charlie');
    expect(document.activeElement).toBe(inputs[1]);
    expect(screen.queryByRole('button', { name: 'charlie' })).not.toBeInTheDocument();
  });

  it('does not suggest anything for a single character', async () => {
    const user = userEvent.setup();
    render(<Harness wordCount={12} />);
    const inputs = getInputs();

    await user.click(inputs[0]);
    await user.type(inputs[0], 'c');

    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('moves focus to the previous input on Backspace in an empty field', async () => {
    const user = userEvent.setup();
    render(<Harness wordCount={12} />);
    const inputs = getInputs();

    await user.click(inputs[0]);
    await user.type(inputs[0], 'delta');
    expect(document.activeElement).toBe(inputs[1]);

    await user.keyboard('{Backspace}');

    expect(inputs[1].value).toBe('');
    expect(document.activeElement).toBe(inputs[0]);
  });

  it('pastes a full phrase across multiple fields', () => {
    render(<Harness wordCount={12} />);
    const inputs = getInputs();
    const phrase = 'alpha bravo charlie delta echo';

    pasteText(inputs[0], phrase);

    expect(inputs.slice(0, 5).map(i => i.value)).toEqual([
      'alpha',
      'bravo',
      'charlie',
      'delta',
      'echo',
    ]);
    expect(inputs[5].value).toBe('');
    // Focus lands on the next empty field.
    expect(document.activeElement).toBe(inputs[5]);
  });

  it('normalizes pasted text (uppercase, punctuation, extra whitespace)', () => {
    render(<Harness wordCount={12} />);
    const inputs = getInputs();

    pasteText(inputs[0], '  ALPHA,  Bravo\ncharlie\tDelta  ');

    expect(inputs.slice(0, 4).map(i => i.value)).toEqual([
      'alpha',
      'bravo',
      'charlie',
      'delta',
    ]);
  });

  it('shows the checksum error when every word is valid but the phrase is rejected', () => {
    const onValidatePhrase = vi.fn().mockReturnValue(false);
    render(<Harness onValidatePhrase={onValidatePhrase} />);
    const inputs = getInputs();

    pasteText(inputs[0], 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima');

    expect(onValidatePhrase).toHaveBeenCalledWith(
      'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima',
    );
    expect(screen.getByText(/Checksum Verification Failed/i)).toBeInTheDocument();
  });

  it('does not show the checksum error when the phrase is accepted', () => {
    render(<Harness onValidatePhrase={() => true} />);
    const inputs = getInputs();

    pasteText(inputs[0], 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima');

    expect(screen.queryByText(/Checksum Verification Failed/i)).not.toBeInTheDocument();
  });

  it('does not show the checksum error while the phrase is incomplete', () => {
    const onValidatePhrase = vi.fn().mockReturnValue(false);
    render(<Harness onValidatePhrase={onValidatePhrase} />);
    const inputs = getInputs();

    pasteText(inputs[0], 'alpha bravo charlie delta echo');

    expect(screen.queryByText(/Checksum Verification Failed/i)).not.toBeInTheDocument();
  });

  it('strips non-letter characters while typing', async () => {
    const user = userEvent.setup();
    render(<Harness wordCount={12} />);
    const inputs = getInputs();

    await user.click(inputs[0]);
    await user.type(inputs[0], 'qi1-2!');

    // Digits/punctuation are removed, leaving the alphabetic remainder which is
    // not a valid word from this wordlist.
    expect(inputs[0].value).toBe('qi');
  });

  it('supports arrow-key navigation between suggestions', async () => {
    const user = userEvent.setup();
    // A wordlist where several words share a prefix so there is a real choice.
    const sharedPrefixList = ['cat', 'catalog', 'cater', 'dog'];
    render(<Harness wordCount={4} wordlist={sharedPrefixList} />);
    const inputs = getInputs();

    await user.click(inputs[0]);
    await user.type(inputs[0], 'ca');

    expect(screen.getByRole('button', { name: 'cat' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'catalog' })).toBeInTheDocument();

    await user.keyboard('{ArrowDown}{Enter}');

    expect(inputs[0].value).toBe('catalog');
    expect(document.activeElement).toBe(inputs[1]);
  });

  it('calls onNext when Tab is pressed in the last field of a valid phrase', async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    render(<Harness wordCount={3} onNext={onNext} onValidatePhrase={() => true} />);
    const inputs = getInputs();

    pasteText(inputs[0], 'alpha bravo charlie');
    await user.click(inputs[2]);
    await user.keyboard('{Tab}');

    await vi.waitFor(() => expect(onNext).toHaveBeenCalled());
  });
});
