import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Collapse the whitespace of the HTML/SVG template literals (template.js, logo.js):
// minifiers never touch string contents, and these strings are most of the bundle.
const compactTemplates = () => ({
  name: 'litha-compact-templates',
  enforce: 'pre',
  transform(code, id) {
    if (!/[\\/]src[\\/](template|logo)\.js$/.test(id)) return null;
    return code.replace(/`[^`]*`/g, (str) => str
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s+/g, ' '));
  },
});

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
    plugins: [compactTemplates()],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      // library mode does not minify by default: we want the smallest package.
      // Terser also shortens the private `_xxx` properties (never used outside the component).
      minify: 'terser',
      terserOptions: {
        compress: { passes: 3, pure_getters: true, unsafe_arrows: true },
        mangle: { properties: { regex: /^_/ } },
        format: { comments: false },
      },
      cssMinify: true,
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
