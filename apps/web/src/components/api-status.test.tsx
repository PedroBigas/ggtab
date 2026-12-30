import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ApiStatus } from './api-status';

describe('ApiStatus', () => {
  afterEach(cleanup);

  it('avisa que a API está no ar', () => {
    render(<ApiStatus health={{ status: 'ok', timestamp: '2026-01-01T12:00:00.000Z' }} />);

    expect(screen.getByRole('status').textContent).toBe('API no ar');
  });

  it('avisa que a API está fora do ar', () => {
    render(<ApiStatus health={null} />);

    expect(screen.getByRole('status').textContent).toBe('API fora do ar');
  });
});
