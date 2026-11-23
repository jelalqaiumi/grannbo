import { describe, expect, it } from 'vitest';
import type {
  ButtonLinkProps,
  ButtonProps,
  ButtonSize,
  ButtonVariant,
  InputProps,
} from './index';

const typed: {
  button: ButtonProps;
  link: ButtonLinkProps;
  size: ButtonSize;
  variant: ButtonVariant;
  input: InputProps;
} = {
  button: {},
  link: { to: '/demo' },
  size: 'md',
  variant: 'primary',
  input: { label: 'E-post' },
};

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

  it('typexporterna går att använda', () => {
    expect(typed.input.label).toBe('E-post');
  });
});
