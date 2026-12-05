import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

function resetEnvironment() {
  // Reset routing and theme state that App persists outside React.
  window.location.hash = '';
  window.localStorage.clear();
  document.documentElement.classList.remove('dark', 'light');
}

describe('App', () => {
  beforeEach(resetEnvironment);

  it('renders the header, branding and both tabs', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /SunderSeed/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Shamir's Secret Sharing for Mnemonic Seeds/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Generate Shares/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Recover Seed/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /How It Works/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /GitHub Repository/i })).toHaveAttribute(
      'href',
      'https://github.com/lior21/SunderSeed',
    );
  });

  it('shows the Generator by default', () => {
    render(<App />);
    expect(screen.getByText('1. Input 12-Word BIP-39 Seed Phrase')).toBeInTheDocument();
    expect(screen.queryByText('SLIP-39 Share #1')).not.toBeInTheDocument();
  });

  it('switches to the Recoverer when "Recover Seed" is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Recover Seed/i }));

    expect(screen.getByText('SLIP-39 Share #1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Share Mnemonic/i })).toBeInTheDocument();
    expect(screen.queryByText('1. Input 12-Word BIP-39 Seed Phrase')).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#recover');
  });

  it('switches back to the Generator from the Recoverer', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Recover Seed/i }));
    await user.click(screen.getByRole('button', { name: /Generate Shares/i }));

    expect(screen.getByText('1. Input 12-Word BIP-39 Seed Phrase')).toBeInTheDocument();
    expect(window.location.hash).toBe('#generate');
  });

  it('honours the initial hash route, including the "recovery" alias', () => {
    window.location.hash = '#recovery';
    render(<App />);
    expect(screen.getByText('SLIP-39 Share #1')).toBeInTheDocument();
  });

  it('opens the How It Works modal from the header and closes via button, Escape, and backdrop without losing state', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Enter a word in Generator before opening the modal
    const firstInput = screen.getAllByRole('textbox')[0];
    await user.type(firstInput, 'abandon');
    expect(firstInput).toHaveValue('abandon');

    // Open via header button
    await user.click(screen.getByRole('button', { name: /How It Works/i }));
    const dialog = screen.getByRole('dialog', { name: /How It Works/i });
    expect(dialog).toBeInTheDocument();
    expect(window.location.hash).toBe('#how-it-works');
    expect(screen.getByLabelText(/How splitting works/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/How recovery works/i)).toBeInTheDocument();

    // Close via close button
    await user.click(screen.getByRole('button', { name: /Close How It Works/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#generate');
    expect(screen.getAllByRole('textbox')[0]).toHaveValue('abandon');

    // Re-open and close via Escape
    await user.click(screen.getByRole('button', { name: /How It Works/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Re-open and close via backdrop click
    await user.click(screen.getByRole('button', { name: /How It Works/i }));
    const backdrop = screen.getByRole('dialog').parentElement!;
    await user.click(backdrop);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getAllByRole('textbox')[0]).toHaveValue('abandon');
  });

  it('opens the How It Works modal directly when #how-it-works is in the URL hash', () => {
    window.location.hash = '#how-it-works';
    render(<App />);
    expect(screen.getByRole('dialog', { name: /How It Works/i })).toBeInTheDocument();
    expect(screen.getByText('1. Input 12-Word BIP-39 Seed Phrase')).toBeInTheDocument();
  });

  it('toggles the theme class on the document element', async () => {
    const user = userEvent.setup();
    render(<App />);

    // matchMedia is mocked to report no light preference, so the default is dark.
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: /Toggle theme/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Toggle theme/i }));

    expect(document.documentElement).toHaveClass('light');
    expect(document.documentElement).not.toHaveClass('dark');

    await user.click(screen.getByRole('button', { name: /Toggle theme/i }));

    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement).not.toHaveClass('light');
  });

  it('persists the chosen theme in localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Toggle theme/i }));

    expect(window.localStorage.getItem('sunderseed-theme')).toBe('light');
  });

  it('restores a saved theme from localStorage', () => {
    window.localStorage.setItem('sunderseed-theme', 'light');
    render(<App />);
    expect(document.documentElement).toHaveClass('light');
  });
});
