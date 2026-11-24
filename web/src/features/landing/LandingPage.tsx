import { lazy, type JSX } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { LazySection } from './LazySection';
import { Hero } from './sections/Hero';

const HowItWorks = lazy(() =>
  import('./sections/HowItWorks').then((module) => ({
    default: module.HowItWorks,
  })),
);

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  return (
    <>
      <SiteHeader tone="onDark" />
      <main id="innehall">
        <Hero />
        <LazySection
          id="sa-fungerar-det"
          component={HowItWorks}
          minHeightClass="min-h-[40rem]"
        />
      </main>
    </>
  );
}
