import { vi } from 'vitest';
import type { NetworkInformationLike } from '../features/landing/heroMedia';

export interface MatchMediaStub {
  readonly queries: string[];
  setMatches(next: boolean): void;
  listenerCount(): number;
}

type ChangeListener = (event: { matches: boolean }) => void;

export function stubMatchMedia(matches: boolean): MatchMediaStub {
  const queries: string[] = [];
  const listeners = new Set<ChangeListener>();
  let current = matches;
  vi.stubGlobal('matchMedia', (query: string) => {
    queries.push(query);
    return {
      get matches() {
        return current;
      },
      media: query,
      addEventListener: (_type: string, listener: ChangeListener) => {
        listeners.add(listener);
      },
      removeEventListener: (_type: string, listener: ChangeListener) => {
        listeners.delete(listener);
      },
    };
  });
  return {
    queries,
    setMatches(next: boolean): void {
      current = next;
      for (const listener of listeners) listener({ matches: next });
    },
    listenerCount(): number {
      return listeners.size;
    },
  };
}

export function stubConnection(
  connection: NetworkInformationLike | undefined,
): void {
  Object.defineProperty(navigator, 'connection', {
    value: connection,
    configurable: true,
  });
}

export function restoreConnection(): void {
  Reflect.deleteProperty(navigator, 'connection');
}
