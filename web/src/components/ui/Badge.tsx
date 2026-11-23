import type * as React from 'react';
import { cn } from '../../lib/cn';

export type BadgeVariant = 'neutral' | 'accent';

export interface BadgeProps extends React.ComponentPropsWithRef<'span'> {
  variant?: BadgeVariant;
}

const BADGE_BASE = 'inline-block rounded-sm px-2 py-0.5 text-sm font-medium';

const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-primary-100 text-primary-900',
  accent: 'bg-accent-100 text-accent-700',
};

export function Badge({
  variant = 'neutral',
  className,
  ...rest
}: BadgeProps): React.JSX.Element {
  return (
    <span
      {...rest}
      className={cn(BADGE_BASE, BADGE_VARIANT_CLASSES[variant], className)}
    />
  );
}
