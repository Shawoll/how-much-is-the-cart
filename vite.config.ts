import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/how-much-is-the-cart/',
  test: {
    include: ['tests/**/*.test.ts'],
    // Tests read the stylesheet as text (tests/offline.test.ts); vitest blanks CSS otherwise.
    css: { include: [/src\/style\.css/] },
  },
});
