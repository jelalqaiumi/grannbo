import type { JSX } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { Hero } from './sections/Hero';

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  return (
    <>
      <SiteHeader tone="onDark" />
      <main id="innehall">
        <Hero />
      </main>
    </>
  );
}
