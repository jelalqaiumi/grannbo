import type { JSX } from 'react';
import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { Logo } from '../brand/Logo';
import type { ButtonVariant } from '../ui';
import { LoginButton } from './LoginButton';

export type SiteHeaderTone = 'onLight' | 'onDark';

export interface SiteHeaderProps {
  tone: SiteHeaderTone;
}

const HEADER_BASE = 'flex items-center justify-between gap-4 px-4 py-4 md:px-8';
const HEADER_TONE_CLASSES: Record<SiteHeaderTone, string> = {
  onLight: 'relative bg-neutral-50',
  onDark: 'absolute inset-x-0 top-0 z-10',
};
const SKIP_LINK =
  'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-20 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-primary-900 focus:outline-2 focus:outline-offset-2 focus:outline-primary-900';
const LOGO_LINK_BASE =
  'inline-block shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4';
const LOGO_LINK_TONE_CLASSES: Record<SiteHeaderTone, string> = {
  onLight: 'outline-primary-900',
  onDark: 'outline-white',
};
const LOGO_SIZE = 'max-sm:h-8';
const LOGIN_VARIANT: Record<SiteHeaderTone, ButtonVariant> = {
  onLight: 'secondary',
  onDark: 'inverse',
};

export function SiteHeader({ tone }: SiteHeaderProps): JSX.Element {
  return (
    <header className={cn(HEADER_BASE, HEADER_TONE_CLASSES[tone])}>
      <a href="#innehall" className={SKIP_LINK}>
        Hoppa till innehållet
      </a>
      <Link
        to="/"
        aria-label="Grannbo, till startsidan"
        className={cn(LOGO_LINK_BASE, LOGO_LINK_TONE_CLASSES[tone])}
      >
        <Logo tone={tone} className={LOGO_SIZE} />
      </Link>
      <LoginButton variant={LOGIN_VARIANT[tone]} size="sm" info="hidden" />
    </header>
  );
}
