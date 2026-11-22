import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['server/src/ensureAnswerKey.ts'],
    include: ['server/src/**/*.test.ts', 'src/pages/Physics/*.test.ts', 'src/data/*.test.ts', 'src/study/*.test.ts', 'src/tutor/*.test.ts'],
    fileParallelism: false,
  },
})
