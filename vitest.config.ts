import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['server/src/**/*.test.ts', 'src/pages/Physics/*.test.ts', 'src/data/*.test.ts'],
    fileParallelism: false,
  },
})
