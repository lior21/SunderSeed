import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Generator from './Generator';
import {
  validateBip39Mnemonic,
  validateSlip39Mnemonic,
} from '../slip39Service';

const VECTOR = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

function seedInputs(): HTMLInputElement[] {
  return screen
    .getAllByRole('textbox')
    .slice(0, 12) as HTMLInputElement[];
}

function pasteSeed(phrase: string) {
  fireEvent.paste(seedInputs()[0], { clipboardData: { getData: () => phrase } });
}

function splitButton(): HTMLButtonElement {
  return screen.getByRole('button', { name: /Split into SLIP-39 Shares/i }) as HTMLButtonElement;
}

function renderedShares(): string[] {
  // The share phrases are the only select-all text blocks in the output section.
  return Array.from(document.querySelectorAll('div.select-all')).map(
    el => (el.textContent || '').trim(),
  );
}

describe('Generator', () => {
  it('renders the 12 seed inputs and the split button disabled', () => {
    render(<Generator />);
    expect(seedInputs()).toHaveLength(12);
    expect(splitButton()).toBeDisabled();
    expect(screen.getByText('1. Input 12-Word BIP-39 Seed Phrase')).toBeInTheDocument();
  });

  it('fills all 12 inputs with a valid mnemonic when generating a random seed', async () => {
    const user = userEvent.setup();
    render(<Generator />);

    await user.click(screen.getByRole('button', { name: /Generate Random Seed/i }));

    const values = seedInputs().map(i => i.value);
    expect(values).toHaveLength(12);
    expect(values.every(v => v.length > 0)).toBe(true);
    expect(validateBip39Mnemonic(values.join(' '))).toBe(true);
    expect(splitButton()).toBeEnabled();
  });

  it('enables splitting once a known valid mnemonic is entered', () => {
    render(<Generator />);
    expect(splitButton()).toBeDisabled();

    pasteSeed(VECTOR);

    expect(seedInputs().map(i => i.value)).toEqual(VECTOR.split(' '));
    expect(splitButton()).toBeEnabled();
  });

  it('keeps splitting disabled for an invalid mnemonic', () => {
    render(<Generator />);
    pasteSeed('abandon '.repeat(11).trim());
    expect(splitButton()).toBeDisabled();
  });

  it('renders 20-word SLIP-39 shares after splitting in simple mode', async () => {
    const user = userEvent.setup();
    render(<Generator />);
    pasteSeed(VECTOR);

    await user.click(splitButton());

    expect(
      await screen.findByText('3. Generated SLIP-39 Shares'),
    ).toBeInTheDocument();

    const shares = renderedShares();
    expect(shares).toHaveLength(3); // default simple mode is 2-of-3
    for (const share of shares) {
      expect(share.split(' ')).toHaveLength(20);
      expect(validateSlip39Mnemonic(share)).toBe(true);
    }

    // One copy button per share.
    expect(screen.getAllByRole('button', { name: /Copy Share/i })).toHaveLength(3);
  });

  it('switches to advanced mode and adds a group', async () => {
    const user = userEvent.setup();
    render(<Generator />);
    pasteSeed(VECTOR);

    await user.click(screen.getByRole('button', { name: /Advanced Split \(Multi-Group\)/i }));

    expect(screen.getByText('Group Shares Setup')).toBeInTheDocument();
    expect(screen.getAllByText('Total Shares (M)')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /Add Group/i }));

    expect(screen.getAllByText('Total Shares (M)')).toHaveLength(2);
    expect(screen.getAllByText('Group 2').length).toBeGreaterThan(0);
  });

  it('splits into shares in advanced mode with an extra group', async () => {
    const user = userEvent.setup();
    render(<Generator />);
    pasteSeed(VECTOR);

    await user.click(screen.getByRole('button', { name: /Advanced Split \(Multi-Group\)/i }));
    await user.click(screen.getByRole('button', { name: /Add Group/i }));
    await user.click(splitButton());

    await screen.findByText('3. Generated SLIP-39 Shares');

    const shares = renderedShares();
    // Group 1 is 1-of-1 (1 share) and the added group defaults to 2-of-3 (3 shares).
    expect(shares).toHaveLength(4);
    for (const share of shares) {
      expect(share.split(' ')).toHaveLength(20);
      expect(validateSlip39Mnemonic(share)).toBe(true);
    }

    // Advanced output labels shares with their group/member position.
    const output = screen.getByText('3. Generated SLIP-39 Shares').closest('div')!;
    expect(within(output).getAllByText(/Group \d+ \| Share \d+/i).length).toBe(4);
  });

  it('copies a share to the clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    render(<Generator />);
    pasteSeed(VECTOR);

    await user.click(splitButton());
    await screen.findByText('3. Generated SLIP-39 Shares');

    const shares = renderedShares();
    const copyButtons = screen.getAllByRole('button', { name: /Copy Share/i });

    await user.click(copyButtons[0]);

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(shares[0]);
    expect(screen.getByRole('button', { name: /Copied!/i })).toBeInTheDocument();
  });

  it('toggles the passphrase visibility', async () => {
    const user = userEvent.setup();
    render(<Generator />);
    pasteSeed(VECTOR);

    const passphrase = screen.getByPlaceholderText(/Enter custom encryption passphrase/i);
    expect(passphrase).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /^Show$/i }));

    expect(passphrase).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /^Hide$/i })).toBeInTheDocument();
  });

  it('prints share cards through window.print', async () => {
    const user = userEvent.setup();
    render(<Generator />);
    pasteSeed(VECTOR);
    await user.click(splitButton());
    await screen.findByText('3. Generated SLIP-39 Shares');

    await user.click(screen.getByRole('button', { name: /Print Share Cards/i }));

    expect(window.print).toHaveBeenCalledTimes(1);
  });
});
