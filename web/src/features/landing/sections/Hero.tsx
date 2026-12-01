import { useEffect, useRef, useState, type JSX } from 'react';
import { PauseIcon } from '../../../components/icons/PauseIcon';
import { PlayIcon } from '../../../components/icons/PlayIcon';
import { LoginButton } from '../../../components/layout/LoginButton';
import { ButtonLink } from '../../../components/ui';
import { HERO } from '../content';
import { useHeroMediaMode } from '../heroMedia';

const HERO_POSTER = '/media/hero-poster.jpg';
const HERO_SECTION =
  'relative isolate flex min-h-svh items-end overflow-hidden bg-primary-900';
const HERO_MEDIA = 'absolute inset-0 -z-10 h-full w-full object-cover';
const HERO_GRADIENT =
  'absolute inset-0 -z-10 bg-linear-to-b from-overlay to-overlay-strong';
const HERO_CONTENT = 'mx-auto w-full max-w-content px-4 pt-32 pb-24 md:px-8';
const HERO_TITLE =
  'max-w-3xl font-heading text-4xl font-semibold text-white md:text-6xl';
const HERO_LEAD = 'mt-6 max-w-2xl text-lg text-white md:text-xl';
const HERO_ACTIONS = 'mt-10 flex flex-wrap gap-4';
const HERO_PAUSE =
  'absolute right-4 bottom-4 inline-flex size-9 items-center justify-center rounded-full bg-overlay text-white outline-white hover:bg-primary-900 focus-visible:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 md:right-8 md:bottom-8';

function HeroVideo(): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const video = videoRef.current!;
    video.setAttribute('muted', '');
    void video.play().catch(() => undefined);
  }, []);

  function togglePlayback(): void {
    const video = videoRef.current!;
    if (paused) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }

  return (
    <>
      <video
        ref={videoRef}
        className={HERO_MEDIA}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={HERO_POSTER}
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      >
        <source src="/media/hero-drone.webm" type="video/webm" />
        <source src="/media/hero-drone.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        className={HERO_PAUSE}
        aria-label={paused ? HERO.playLabel : HERO.pauseLabel}
        onClick={togglePlayback}
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
      </button>
    </>
  );
}

export function Hero(): JSX.Element {
  const mode = useHeroMediaMode();
  return (
    <section aria-labelledby="hero-rubrik" className={HERO_SECTION}>
      {mode === 'video' ? (
        <HeroVideo />
      ) : (
        <img
          className={HERO_MEDIA}
          src={HERO_POSTER}
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
        />
      )}
      <div className={HERO_GRADIENT} aria-hidden="true" />
      <div className={HERO_CONTENT}>
        <h1 id="hero-rubrik" className={HERO_TITLE}>
          {HERO.title}
        </h1>
        <p className={HERO_LEAD}>{HERO.lead}</p>
        <div className={HERO_ACTIONS}>
          <LoginButton variant="accent" size="lg" info="visible" />
          <ButtonLink href={HERO.secondaryCta.href} variant="inverse" size="lg">
            {HERO.secondaryCta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
