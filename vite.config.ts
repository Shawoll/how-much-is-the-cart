import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/how-much-is-the-cart/',
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
