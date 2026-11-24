import type { JSX } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  return (
    <>
      <SiteHeader tone="onLight" />
      <main id="innehall">
        <h1 className="px-4 py-16 text-center font-heading text-4xl font-semibold">
          Grannbo
        </h1>
      </main>
    </>
  );
}
