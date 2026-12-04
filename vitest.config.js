import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    environmentOptions: { jsdom: { url: 'http://localhost/joining-pipes/' } },
    reporters: process.env.CI ? ['default', 'github-actions'] : ['default'],
    testTimeout: 20000,
  },
});
