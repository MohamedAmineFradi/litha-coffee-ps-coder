import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// npm library build (-> dist/)
//   `vite build`                  : core, ESM + UMD (src/index.js)
//   `vite build --mode adapters`  : React / Vue adapters, ESM, core kept external
export default defineConfig(({ mode }) => {
  if (mode === 'adapters') {
    return {
      build: {
        outDir: 'dist',
        emptyOutDir: false,
        lib: {
          entry: {
            react: resolve(import.meta.dirname, 'src/adapters/react.js'),
            vue: resolve(import.meta.dirname, 'src/adapters/vue.js'),
          },
          formats: ['es'],
          fileName: (_format, name) => `${name}.js`,
        },
        rollupOptions: {
          // 0 runtime dependency: the frameworks and our own core stay external.
          external: ['react', 'vue', 'litha-coffee-ps-coder'],
        },
      },
    };
  }

  return {
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      lib: {
        entry: resolve(import.meta.dirname, 'src/index.js'),
        name: 'LithaLoader',
        formats: ['es', 'umd'],
        fileName: (format) => (format === 'es' ? 'litha-loader.js' : 'litha-loader.umd.cjs'),
      },
      rollupOptions: {
        external: ['react', 'vue'],
        output: { exports: 'named' },
      },
    },
    test: {
      environment: 'happy-dom',
      include: ['tests/**/*.test.js'],
    },
  };
});
