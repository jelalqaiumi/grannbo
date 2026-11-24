import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type JSX,
  type LazyExoticComponent,
  type ReactNode,
} from 'react';
import { Skeleton } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { SectionId } from './content';

export type LazyRegionId = SectionId | 'sidfot';
export interface LazySectionProps {
  id: LazyRegionId; // 'sidfot' bara för footern på landningssidan (1.19)
  component: LazyExoticComponent<() => JSX.Element>; // skapad med lazy() på modulnivå
  minHeightClass: string; // uppskattad höjd, t.ex. 'min-h-[40rem]'; justeras i 1.22
}

const LAZY_SKELETON = 'mx-auto w-full max-w-content';

function mountsAtOnce(): boolean {
  return (
    window.location.hash !== '' || typeof IntersectionObserver === 'undefined'
  );
}

function MarkLoaded({
  onLoaded,
  children,
}: {
  onLoaded: (loaded: true) => void;
  children: ReactNode;
}): ReactNode {
  useEffect(() => {
    onLoaded(true);
  }, [onLoaded]);
  return children;
}

export function LazySection({
  id,
  component: Component,
  minHeightClass,
}: LazySectionProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(mountsAtOnce);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(ref.current!);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const afterLoad = () => {
      timer = setTimeout(() => setVisible(true), 200);
    };
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('load', afterLoad);
      clearTimeout(timer);
    };
  }, [visible]);

  const fallback = <Skeleton className={cn(LAZY_SKELETON, minHeightClass)} />;
  return (
    <div
      id={id}
      ref={ref}
      className="scroll-mt-4"
      aria-busy={loaded ? undefined : true}
    >
      {visible ? (
        <Suspense fallback={fallback}>
          <MarkLoaded onLoaded={setLoaded}>
            <Component />
          </MarkLoaded>
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
