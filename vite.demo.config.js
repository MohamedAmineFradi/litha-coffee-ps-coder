import { defineConfig } from 'vite';

// Static demo site build (-> dist-demo/), deployable as-is on GitHub Pages, Vercel or Netlify.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist-demo',
    emptyOutDir: true,
  },
});
