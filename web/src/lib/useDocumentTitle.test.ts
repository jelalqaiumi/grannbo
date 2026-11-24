import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDocumentTitle } from './useDocumentTitle';

describe('useDocumentTitle', () => {
  it('sätter document.title', () => {
    document.title = 'Före';
    renderHook(() => useDocumentTitle('Första titeln'));
    expect(document.title).toBe('Första titeln');
  });

  it('byter titel när argumentet ändras', () => {
    document.title = 'Före';
    const { rerender } = renderHook(
      ({ title }: { title: string }) => useDocumentTitle(title),
      { initialProps: { title: 'Första titeln' } },
    );
    expect(document.title).toBe('Första titeln');
    rerender({ title: 'Andra titeln' });
    expect(document.title).toBe('Andra titeln');
  });
});
