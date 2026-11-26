import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type JSX,
  type LazyExoticComponent,
  type ReactNode,
} from 'react';
import { Button, Skeleton } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { SectionId } from './content';

export type LazyRegionId = SectionId | 'sidfot';
export interface LazySectionProps {
  id: LazyRegionId; // 'sidfot' bara för footern på landningssidan (1.19)
  component: LazyExoticComponent<() => JSX.Element>; // skapad med lazy() på modulnivå
  minHeightClass: string; // uppskattad höjd, t.ex. 'min-h-[40rem]'; justeras i 1.22
}

const LAZY_SKELETON = 'mx-auto w-full max-w-content';
const LOAD_ERROR =
  'mx-auto flex w-full max-w-content flex-col items-start gap-4 px-4 py-16 md:px-8';
const LOAD_ERROR_TEXT = 'text-neutral-600';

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

// Fångar ett avvisat lazy()-löfte, så att resten av sidan står kvar (D105).
class LoadErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function reloadPage(): void {
  window.history.go(0);
}

function LoadError(): JSX.Element {
  return (
    <div className={LOAD_ERROR}>
      <p className={LOAD_ERROR_TEXT}>
        Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och
        ladda om sidan.
      </p>
      <Button variant="secondary" onClick={reloadPage}>
        Ladda om sidan
      </Button>
    </div>
  );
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
        <LoadErrorBoundary
          fallback={
            <MarkLoaded onLoaded={setLoaded}>
              <LoadError />
            </MarkLoaded>
          }
        >
          <Suspense fallback={fallback}>
            <MarkLoaded onLoaded={setLoaded}>
              <Component />
            </MarkLoaded>
          </Suspense>
        </LoadErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
