import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// Directus gives extensions its own copy of the SDK at run time; the tests use a stand-in for definePanel.
export default defineConfig({
  resolve: {
    alias: { '@directus/extensions-sdk': fileURLToPath(new URL('./test/sdk-stub.ts', import.meta.url)) },
  },
});
