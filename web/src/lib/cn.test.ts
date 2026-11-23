import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('tar bort falska delar och behåller ordningen', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b');
  });

  it('ger tom sträng utan argument', () => {
    expect(cn()).toBe('');
  });
});
