import { renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest';
import { ToastProvider } from './Toast';
import { useToast } from './toastContext';

describe('useToast', () => {
  describe('utan provider', () => {
    let spy: MockInstance<typeof console.error>;
    beforeEach(() => {
      spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      spy.mockRestore();
    });

    it('useToast utanför ToastProvider kastar', () => {
      expect(() => renderHook(() => useToast())).toThrow(
        new Error('useToast måste användas inom ToastProvider.'),
      );
    });
  });

  it('useToast inom ToastProvider ger show och dismiss', () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });
    expect(typeof result.current.show).toBe('function');
    expect(typeof result.current.dismiss).toBe('function');
  });
});
