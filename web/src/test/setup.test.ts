import { getConfig } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('setup', () => {
  it('find och waitFor väntar högst 5000 ms', () => {
    expect(getConfig().asyncUtilTimeout).toBe(5000);
  });

  it('ett test får högst 20000 ms', ({ task }) => {
    expect(task.timeout).toBe(20000);
  });
});
