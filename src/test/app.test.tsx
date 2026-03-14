import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('Agent Busty', () => {
  it('keeps the artifacts panel hidden until the first prompt is submitted', () => {
    render(<App />);
    expect(screen.queryByLabelText(/artifacts panel/i)).not.toBeInTheDocument();
  });

  it('reveals the artifacts panel and streams the dimension sweep after submit', async () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/decision prompt/i), {
      target: {
        value: 'Should we acquire a smaller competitor before our next fundraise?',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    expect(screen.getByLabelText(/artifacts panel/i)).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByRole('heading', { name: /final view/i })).toBeInTheDocument();
      },
      { timeout: 5000 },
    );

    expect(screen.getByRole('heading', { name: /run record/i })).toBeInTheDocument();
  });
});
