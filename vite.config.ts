import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib';

  return {
    build: isLib
      ? {
          lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'ZafireSmartSearch',
            fileName: (format) => `zafire-smart-search.${format}.js`,
            formats: ['es', 'umd'],
          },
          sourcemap: true,
        }
      : {
          outDir: 'dist-demo',
          sourcemap: true,
        },
    test: {
      environment: 'happy-dom',
      globals: true,
      setupFiles: ['./tests/setup.ts'],
      include: ['tests/**/*.test.ts'],
    },
  };
});
