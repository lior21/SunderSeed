import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HowItWorks from './HowItWorks';

describe('HowItWorks', () => {
  it('renders the first question open by default with both flow diagrams', () => {
    render(<HowItWorks />);

    const firstButton = screen.getByRole('button', {
      name: /How does splitting and recovering a seed work\?/i,
    });
    expect(firstButton).toHaveAttribute('aria-expanded', 'true');

    expect(
      screen.getByLabelText(/How splitting works: a 12-Word Master Seed/i),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/How recovery works: combine Share 1 and Share 3/i),
    ).toBeInTheDocument();
  });

  it('starts other questions collapsed and toggles them on click', async () => {
    const user = userEvent.setup();
    render(<HowItWorks />);

    const networkButton = screen.getByRole('button', {
      name: /How do I know SunderSeed isn't sending my seed anywhere\?/i,
    });
    expect(networkButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Content Security Policy/i)).not.toBeInTheDocument();

    await user.click(networkButton);
    expect(networkButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Content Security Policy/i)).toBeInTheDocument();

    await user.click(networkButton);
    expect(networkButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Content Security Policy/i)).not.toBeInTheDocument();
  });

  it('allows collapsing the first question as well', async () => {
    const user = userEvent.setup();
    render(<HowItWorks />);

    const firstButton = screen.getByRole('button', {
      name: /How does splitting and recovering a seed work\?/i,
    });
    expect(firstButton).toHaveAttribute('aria-expanded', 'true');

    await user.click(firstButton);
    expect(firstButton).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByLabelText(/How splitting works: a 12-Word Master Seed/i),
    ).not.toBeInTheDocument();
  });
});
