import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-900 text-white outline-primary-900 not-disabled:hover:bg-primary-800',
  accent:
    'bg-accent-500 text-primary-900 outline-white not-disabled:hover:bg-white',
  secondary:
    'border-2 border-primary-900 bg-transparent text-primary-900 outline-primary-900 not-disabled:hover:bg-primary-100',
  inverse:
    'border-2 border-white bg-transparent text-white outline-white not-disabled:hover:bg-white not-disabled:hover:text-primary-900',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-base',
  lg: 'h-12 px-6 text-lg',
};

export function buttonClassName({
  variant = 'primary',
  size = 'md',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
}): string {
  return cn(BUTTON_BASE, VARIANT_CLASSES[variant], SIZE_CLASSES[size]);
}
