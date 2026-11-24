import { useEffect, useState } from 'react';

export type HeroMediaMode = 'video' | 'poster';
export interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const SLOW_EFFECTIVE_TYPES: readonly string[] = ['slow-2g', '2g', '3g'];

export function isSlowConnection(
  connection: NetworkInformationLike | undefined,
): boolean {
  if (connection === undefined) return false;
  return (
    connection.saveData === true ||
    SLOW_EFFECTIVE_TYPES.includes(connection.effectiveType ?? '')
  );
}

export function getHeroMediaMode(env: {
  reducedMotion: boolean;
  connection?: NetworkInformationLike;
}): HeroMediaMode {
  return env.reducedMotion || isSlowConnection(env.connection)
    ? 'poster'
    : 'video';
}

export function readConnection(): NetworkInformationLike | undefined {
  return (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
}

export function useHeroMediaMode(): HeroMediaMode {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return getHeroMediaMode({ reducedMotion, connection: readConnection() });
}
