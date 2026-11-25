import { lazy, useEffect, type JSX } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { LazySection } from './LazySection';
import { Hero } from './sections/Hero';

const HowItWorks = lazy(() =>
  import('./sections/HowItWorks').then((module) => ({
    default: module.HowItWorks,
  })),
);
const Premises = lazy(() =>
  import('./sections/Premises').then((module) => ({
    default: module.Premises,
  })),
);

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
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
        <LazySection
          id="lokalerna"
          component={Premises}
          minHeightClass="min-h-[60rem]"
        />
      </main>
    </>
  );
}
