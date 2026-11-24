import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  restoreConnection,
  stubConnection,
  stubMatchMedia,
} from './stubMatchMedia';

describe('stubMatchMedia', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    restoreConnection();
  });

  it('stubMatchMedia ger matches och sparar frågan', () => {
    const stub = stubMatchMedia(true);
    const list = window.matchMedia('(prefers-reduced-motion: reduce)');
    expect(list.matches).toBe(true);
    expect(list.media).toBe('(prefers-reduced-motion: reduce)');
    expect(stub.queries).toEqual(['(prefers-reduced-motion: reduce)']);
  });

  it('setMatches anropar lyssnarna med det nya värdet', () => {
    const stub = stubMatchMedia(false);
    const list = window.matchMedia('(prefers-reduced-motion: reduce)');
    const first = vi.fn();
    const second = vi.fn();
    list.addEventListener('change', first);
    window
      .matchMedia('(prefers-reduced-motion: reduce)')
      .addEventListener('change', second);
    expect(stub.listenerCount()).toBe(2);
    stub.setMatches(true);
    expect(first).toHaveBeenCalledWith({ matches: true });
    expect(second).toHaveBeenCalledWith({ matches: true });
    expect(list.matches).toBe(true);
    list.removeEventListener('change', first);
    expect(stub.listenerCount()).toBe(1);
    stub.setMatches(false);
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenLastCalledWith({ matches: false });
    expect(list.matches).toBe(false);
  });

  it('stubMatchMedia tål två anrop i samma test', () => {
    stubMatchMedia(true);
    const stub = stubMatchMedia(false);
    expect(window.matchMedia('(min-width: 1px)').matches).toBe(false);
    expect(stub.queries).toEqual(['(min-width: 1px)']);
  });

  it('stubConnection tål två anrop och restoreConnection tar bort egenskapen', () => {
    stubConnection({ saveData: true });
    stubConnection({ effectiveType: '2g' });
    expect(
      (navigator as Navigator & { connection?: unknown }).connection,
    ).toEqual({ effectiveType: '2g' });
    restoreConnection();
    expect('connection' in navigator).toBe(false);
  });
});
