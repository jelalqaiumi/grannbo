import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  restoreConnection,
  stubConnection,
  stubMatchMedia,
} from '../../test/stubMatchMedia';
import {
  getHeroMediaMode,
  isSlowConnection,
  readConnection,
  useHeroMediaMode,
} from './heroMedia';

afterEach(() => {
  vi.unstubAllGlobals();
  restoreConnection();
  vi.restoreAllMocks();
});

describe('isSlowConnection', () => {
  it('isSlowConnection: connection undefined ger false', () => {
    expect(isSlowConnection(undefined)).toBe(false);
  });

  it('isSlowConnection: tomt objekt ger false', () => {
    expect(isSlowConnection({})).toBe(false);
  });

  it('isSlowConnection: saveData true ger true', () => {
    expect(isSlowConnection({ saveData: true })).toBe(true);
  });

  it('isSlowConnection: saveData false och 4g ger false', () => {
    expect(isSlowConnection({ saveData: false, effectiveType: '4g' })).toBe(
      false,
    );
  });

  it('isSlowConnection: effectiveType slow-2g ger true', () => {
    expect(isSlowConnection({ effectiveType: 'slow-2g' })).toBe(true);
  });

  it('isSlowConnection: effectiveType 2g ger true', () => {
    expect(isSlowConnection({ effectiveType: '2g' })).toBe(true);
  });

  it('isSlowConnection: effectiveType 3g ger true', () => {
    expect(isSlowConnection({ effectiveType: '3g' })).toBe(true);
  });

  it('isSlowConnection: effectiveType 4g ger false', () => {
    expect(isSlowConnection({ effectiveType: '4g' })).toBe(false);
  });
});

describe('getHeroMediaMode', () => {
  it('getHeroMediaMode: reducedMotion ger poster', () => {
    expect(getHeroMediaMode({ reducedMotion: true })).toBe('poster');
  });

  it('getHeroMediaMode: långsam anslutning ger poster', () => {
    expect(
      getHeroMediaMode({
        reducedMotion: false,
        connection: { effectiveType: '2g' },
      }),
    ).toBe('poster');
  });

  it('getHeroMediaMode: snabb anslutning utan reduce ger video', () => {
    expect(
      getHeroMediaMode({
        reducedMotion: false,
        connection: { effectiveType: '4g' },
      }),
    ).toBe('video');
  });

  it('getHeroMediaMode: utan connection och utan reduce ger video', () => {
    expect(getHeroMediaMode({ reducedMotion: false })).toBe('video');
  });
});

describe('useHeroMediaMode', () => {
  it('useHeroMediaMode läser prefers-reduced-motion: reduce', () => {
    const stub = stubMatchMedia(false);
    renderHook(() => useHeroMediaMode());
    expect(stub.queries).toContain('(prefers-reduced-motion: reduce)');
  });

  it('useHeroMediaMode ger poster när reduce gäller från start', () => {
    stubMatchMedia(true);
    const { result } = renderHook(() => useHeroMediaMode());
    expect(result.current).toBe('poster');
  });

  it('useHeroMediaMode ger aldrig video när reduce gäller från start', () => {
    stubMatchMedia(true);
    const seen: string[] = [];
    renderHook(() => {
      const mode = useHeroMediaMode();
      seen.push(mode);
      return mode;
    });
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((mode) => mode === 'poster')).toBe(true);
  });

  it('useHeroMediaMode byter till poster när reduce slås på', () => {
    const stub = stubMatchMedia(false);
    const { result } = renderHook(() => useHeroMediaMode());
    expect(result.current).toBe('video');
    act(() => stub.setMatches(true));
    expect(result.current).toBe('poster');
  });

  it('useHeroMediaMode byter till video när reduce slås av', () => {
    const stub = stubMatchMedia(true);
    const { result } = renderHook(() => useHeroMediaMode());
    expect(result.current).toBe('poster');
    act(() => stub.setMatches(false));
    expect(result.current).toBe('video');
  });

  it('useHeroMediaMode tar bort lyssnaren vid avmontering', () => {
    const stub = stubMatchMedia(false);
    const { unmount } = renderHook(() => useHeroMediaMode());
    expect(stub.listenerCount()).toBe(1);
    unmount();
    expect(stub.listenerCount()).toBe(0);
  });

  it('useHeroMediaMode läser navigator.connection', () => {
    stubMatchMedia(false);
    stubConnection({ saveData: true });
    const { result } = renderHook(() => useHeroMediaMode());
    expect(result.current).toBe('poster');
  });

  it('readConnection ger undefined utan navigator.connection', () => {
    expect('connection' in navigator).toBe(false);
    expect(readConnection()).toBeUndefined();
  });
});
