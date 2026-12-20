import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

const LAZY_CHUNK_RE =
  /(?:v2-micro-data|v2-micro-widgets|v2-codex-drawer|v2-postcard|islandAudioEngine|postprocessingVendor|vendor-postprocessing)/i;

export default defineConfig({
  base: '/home/',
  plugins: [glsl()],
  build: {
    outDir: '../home',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    modulePreload: {
      polyfill: true,
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => !LAZY_CHUNK_RE.test(dep));
      },
    },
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
              name: 'v2-micro-data',
              test: /src[\\/]data[\\/]microAppData/,
              priority: 22,
              includeDependenciesRecursively: false,
            },
            {
              name: 'v2-micro-widgets',
              test: /src[\\/]ui[\\/]microWidgets/,
              priority: 21,
              includeDependenciesRecursively: false,
            },
            {
              name: 'v2-codex-drawer',
              test: /src[\\/]ui[\\/]codexDrawer/,
              priority: 20,
              includeDependenciesRecursively: false,
            },
            {
              name: 'v2-postcard',
              test: /src[\\/]scene[\\/]postcard/,
              priority: 20,
              includeDependenciesRecursively: false,
            },
            {
              name: 'islandAudioEngine',
              test: /src[\\/]audio[\\/]islandAudioEngine/,
              priority: 20,
              includeDependenciesRecursively: false,
            },
            {
              name: 'postprocessingVendor',
              test: /src[\\/]scene[\\/]postprocessingVendor|node_modules[\\/](postprocessing|n8ao)/,
              priority: 18,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
});
