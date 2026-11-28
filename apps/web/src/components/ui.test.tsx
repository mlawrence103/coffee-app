import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Stars, humanize } from './ui';

describe('Stars', () => {
  it('reports the star the user taps', () => {
    const onChange = vi.fn();
    render(<Stars value={2} onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: '4 stars' }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('marks the current rating as checked', () => {
    render(<Stars value={3} onChange={() => {}} />);
    expect(screen.getByRole('radio', { name: '3 stars' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('humanize', () => {
  it('turns enum values into labels', () => {
    expect(humanize('POUR_OVER')).toBe('Pour over');
  });
});
