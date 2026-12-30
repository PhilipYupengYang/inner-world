import { describe, expect, it, vi } from 'vitest';
import { copyTextReliably } from '../utils/clipboard';

describe('copyTextReliably', () => {
  it('uses navigator.clipboard.writeText when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const ok = await copyTextReliably('hello inner world');
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello inner world');
  });

  it('falls back to document.execCommand when clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
    });

    const ok = await copyTextReliably('fallback text');
    expect(ok).toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });
});
