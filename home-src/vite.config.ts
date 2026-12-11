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
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-three-core',
              test: /[\\/]node_modules[\\/]three[\\/]build[\\/]three\.core\.js/,
              priority: 30,
            },
            {
              name: 'vendor-three',
              test: /[\\/]node_modules[\\/]three[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-postprocessing',
              test: /[\\/]node_modules[\\/]postprocessing[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-bvh',
              test: /[\\/]node_modules[\\/]three-mesh-bvh[\\/]/,
              priority: 20,
            },
            {
              name: 'cabin-shaders',
              test: /[\\/]src[\\/]shaders[\\/]/,
              priority: 15,
            },
            {
              name: 'japan-world',
              test: /[\\/]src[\\/](?:scene[\\/]japan|state[\\/]gameStore)/,
              priority: 15,
            },
            {
              name: 'cabin-ui',
              test: /[\\/]src[\\/](?:ui|i18n)[\\/]/,
              priority: 12,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 4173,
  },
});
