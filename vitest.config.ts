import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['server/src/**/*.test.ts', 'src/pages/Physics/formulas.test.ts'],
    fileParallelism: false,
  },
})
