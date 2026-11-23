import { describe, expect, it } from 'vitest';
import { buttonClassName } from './buttonClassName';

const BASE = [
  'inline-flex',
  'items-center',
  'justify-center',
  'gap-2',
  'rounded-md',
  'font-medium',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'disabled:cursor-not-allowed',
  'disabled:opacity-60',
];

const PRIMARY = [
  'bg-primary-900',
  'text-white',
  'outline-primary-900',
  'not-disabled:hover:bg-primary-800',
];
const ACCENT = [
  'bg-accent-500',
  'text-primary-900',
  'outline-white',
  'not-disabled:hover:bg-white',
];
const SECONDARY = [
  'border-2',
  'border-primary-900',
  'bg-transparent',
  'text-primary-900',
  'outline-primary-900',
  'not-disabled:hover:bg-primary-100',
];
const INVERSE = [
  'border-2',
  'border-white',
  'bg-transparent',
  'text-white',
  'outline-white',
  'not-disabled:hover:bg-white',
  'not-disabled:hover:text-primary-900',
];

const SM = ['h-9', 'px-3', 'text-sm'];
const MD = ['h-11', 'px-5', 'text-base'];
const LG = ['h-12', 'px-6', 'text-lg'];

function classSet(value: string): string[] {
  return value.split(' ').sort();
}

function expected(...groups: string[][]): string[] {
  return groups.flat().sort();
}

describe('buttonClassName', () => {
  it('ger bas, primary och md utan argument', () => {
    expect(classSet(buttonClassName({}))).toEqual(expected(BASE, PRIMARY, MD));
  });

  it.each([
    ['primary', PRIMARY],
    ['accent', ACCENT],
    ['secondary', SECONDARY],
    ['inverse', INVERSE],
  ] as const)('variant %s med md', (variant, classes) => {
    expect(classSet(buttonClassName({ variant, size: 'md' }))).toEqual(
      expected(BASE, classes, MD),
    );
  });

  it.each([
    ['sm', SM],
    ['md', MD],
    ['lg', LG],
  ] as const)('storlek %s med primary', (size, classes) => {
    expect(classSet(buttonClassName({ variant: 'primary', size }))).toEqual(
      expected(BASE, PRIMARY, classes),
    );
  });
});
