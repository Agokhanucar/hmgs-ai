import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Project-local cache: parallel runs in the monorepo must not share one cache dir
  cacheDir: 'node_modules/.vite',
  test: {
    globals: true,
    include: ['src/**/*.spec.ts', 'test/**/*.spec.ts'],
  },
});
