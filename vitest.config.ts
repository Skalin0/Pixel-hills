import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['server/src/ensureAnswerKey.ts'],
    include: ['server/src/**/*.test.ts', 'src/**/*.test.ts'],
    fileParallelism: false,
  },
})
