import { describe, expect, it } from 'vitest';
import type {
  AccordionItem,
  AccordionProps,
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
  ToastApi,
  ToastOptions,
  ToastVariant,
} from './index';

const typed: {
  accordion: AccordionProps;
  accordionItem: AccordionItem;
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
  toastApi: ToastApi;
  toastOptions: ToastOptions;
  toastVariant: ToastVariant;
} = {
  accordion: { items: [], headingLevel: 3 },
  accordionItem: { id: 'fraga', title: 'Fråga', content: 'Svar' },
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
  toastApi: { show: () => 'toast-1', dismiss: () => undefined },
  toastOptions: { title: 'Sparat' },
  toastVariant: 'error',
};

describe('ui/index', () => {
  it('exporterar exakt komponentbibliotekets namn', async () => {
    const module = await import('./index');
    expect(Object.keys(module).sort()).toEqual([
      'Accordion',
      'Badge',
      'Button',
      'ButtonLink',
      'Card',
      'EmptyState',
      'Input',
      'Skeleton',
      'ToastProvider',
      'buttonClassName',
      'useToast',
    ]);
  });

  it('typexporterna går att använda', () => {
    expect(typed.input.label).toBe('E-post');
  });
});
