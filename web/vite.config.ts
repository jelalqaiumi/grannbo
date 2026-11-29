/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Gränsen per test (1.17, D111). Ett test med flera väntor på lata moduler
// tog under last över Vitests standard 5000 ms.
const TEST_TIMEOUT_MS = 20_000;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.ts'],
    testTimeout: TEST_TIMEOUT_MS,
  },
});
