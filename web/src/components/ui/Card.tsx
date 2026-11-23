import { createElement } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

export type CardElement = 'div' | 'article' | 'li';
export type CardVariant = 'default' | 'elevated';
export type CardPadding = 'none' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  ref?: React.Ref<HTMLElement>;
  as?: CardElement;
  variant?: CardVariant;
  padding?: CardPadding;
}

const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'rounded-lg border border-neutral-300 bg-white',
  elevated: 'rounded-lg bg-white shadow-md',
};

const CARD_PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  md: 'p-5',
  lg: 'p-8',
};

export function Card({
  as = 'div',
  variant = 'default',
  padding = 'md',
  className,
  ...rest
}: CardProps): React.JSX.Element {
  return createElement(as, {
    ...rest,
    className: cn(
      CARD_VARIANT_CLASSES[variant],
      CARD_PADDING_CLASSES[padding],
      className,
    ),
  });
}
