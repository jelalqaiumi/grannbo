import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest körs utan globals (vite.config.ts), så Testing Library registrerar
// ingen städning själv. Den görs här, en gång för alla testfiler.
afterEach(cleanup);

// Gränsen för find* och waitFor (1.17, D111). Lata moduler laddas i verklig
// tid och tog under last mer än standardgränsen 1000 ms.
const ASYNC_UTIL_TIMEOUT_MS = 5_000;
configure({ asyncUtilTimeout: ASYNC_UTIL_TIMEOUT_MS });
