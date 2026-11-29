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
const ForBoard = lazy(() =>
  import('./sections/ForBoard').then((module) => ({
    default: module.ForBoard,
  })),
);
const MobileApp = lazy(() =>
  import('./sections/MobileApp').then((module) => ({
    default: module.MobileApp,
  })),
);
const Pricing = lazy(() =>
  import('./sections/Pricing').then((module) => ({ default: module.Pricing })),
);
const Faq = lazy(() =>
  import('./sections/Faq').then((module) => ({ default: module.Faq })),
);

const USER_SCROLL_EVENTS = [
  'wheel',
  'touchstart',
  'keydown',
  'pointerdown',
] as const;
const SCROLL_WAIT_MS = 10_000; // så länge rullningen väntar på de lata sektionerna (D105)

// Rullar till elementet i location.hash när ingen lat sektion längre har aria-busy (D102).
function scrollToHashWhenLoaded(): () => void {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target === null) return () => undefined;
  const stop = (): void => {
    observer.disconnect();
    clearTimeout(timer);
    for (const type of USER_SCROLL_EVENTS)
      window.removeEventListener(type, stop);
  };
  const observer = new MutationObserver(() => {
    if (document.querySelector('[aria-busy="true"]') !== null) return;
    stop();
    target.scrollIntoView();
  });
  observer.observe(document.body, {
    subtree: true,
    attributeFilter: ['aria-busy'],
  });
  for (const type of USER_SCROLL_EVENTS)
    window.addEventListener(type, stop, { passive: true });
  const timer = setTimeout(stop, SCROLL_WAIT_MS);
  return stop;
}

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  useEffect(scrollToHashWhenLoaded, []);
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
        <LazySection
          id="for-styrelsen"
          component={ForBoard}
          minHeightClass="min-h-[50rem]"
        />
        <LazySection
          id="mobilappen"
          component={MobileApp}
          minHeightClass="min-h-[45rem]"
        />
        <LazySection
          id="prisplan"
          component={Pricing}
          minHeightClass="min-h-[35rem]"
        />
        <LazySection
          id="vanliga-fragor"
          component={Faq}
          minHeightClass="min-h-[55rem]"
        />
      </main>
    </>
  );
}
