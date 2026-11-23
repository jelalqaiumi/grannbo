import { describe, expect, it } from 'vitest';
import type {
  BadgeProps,
  BadgeVariant,
  ButtonLinkProps,
  ButtonProps,
  ButtonSize,
  ButtonVariant,
  CardElement,
  CardPadding,
  CardProps,
  CardVariant,
  EmptyStateProps,
  InputProps,
  SkeletonProps,
  SkeletonShape,
} from './index';

const typed: {
  badge: BadgeProps;
  badgeVariant: BadgeVariant;
  button: ButtonProps;
  link: ButtonLinkProps;
  size: ButtonSize;
  variant: ButtonVariant;
  cardElement: CardElement;
  cardPadding: CardPadding;
  card: CardProps;
  cardVariant: CardVariant;
  emptyState: EmptyStateProps;
  input: InputProps;
  skeleton: SkeletonProps;
  skeletonShape: SkeletonShape;
} = {
  badge: {},
  badgeVariant: 'accent',
  button: {},
  link: { to: '/demo' },
  size: 'md',
  variant: 'primary',
  cardElement: 'li',
  cardPadding: 'none',
  card: {},
  cardVariant: 'elevated',
  emptyState: { title: 'Tomt' },
  input: { label: 'E-post' },
  skeleton: {},
  skeletonShape: 'circle',
};

describe('ui/index', () => {
  it('exporterar exakt komponentbibliotekets namn', async () => {
    const module = await import('./index');
    expect(Object.keys(module).sort()).toEqual([
      'Badge',
      'Button',
      'ButtonLink',
      'Card',
      'EmptyState',
      'Input',
      'Skeleton',
      'buttonClassName',
    ]);
  });

  it('typexporterna går att använda', () => {
    expect(typed.input.label).toBe('E-post');
  });
});
