import { describe, expect, it } from 'vitest';

describe('ui/index', () => {
  it('exporterar exakt komponentbibliotekets namn', async () => {
    const module = await import('./index');
    expect(Object.keys(module).sort()).toEqual([
      'Button',
      'ButtonLink',
      'Input',
      'buttonClassName',
    ]);
  });
});
