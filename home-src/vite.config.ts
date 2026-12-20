import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  base: '/home/',
  plugins: [glsl()],
  build: {
    outDir: '../home',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]three\.core\.js/,
              priority: 35,
            },
            {
              name: 'vendor-three-addons',
              test: /node_modules[\\/]three[\\/](examples|addons)/,
              priority: 30,
            },
            {
              name: 'vendor-three',
              test: /node_modules[\\/](three|meshoptimizer)/,
              priority: 25,
            },
            {
              name: 'vendor-postprocessing',
              test: /node_modules[\\/](postprocessing|n8ao)/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});
