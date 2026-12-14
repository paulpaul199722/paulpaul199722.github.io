import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const APP_BASE_PATH = '/ielts8/';
const BASE_PRECACHE_URLS = [
  '/ielts8/',
  '/ielts8/index.html',
  '/ielts8/manifest.json',
  '/ielts8/icon.svg',
  '/ielts8/icon-192.png',
  '/ielts8/icon-512.png',
  '/ielts8/apple-touch-icon.png',
];

interface NodeDirEntry {
  name: string;
  isDirectory(): boolean;
  isFile(): boolean;
}

interface NodeFsModule {
  existsSync(filePath: string): boolean;
  readdirSync(dirPath: string, options: { withFileTypes: true }): NodeDirEntry[];
  readFileSync(filePath: string, encoding: 'utf8'): string;
  writeFileSync(filePath: string, data: string, encoding: 'utf8'): void;
}

interface NodePathModule {
  join(...paths: string[]): string;
  resolve(...paths: string[]): string;
}

function collectRelativeFiles(
  fs: NodeFsModule,
  path: NodePathModule,
  dirPath: string,
  prefix = ''
): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectRelativeFiles(fs, path, full, rel));
    } else if (entry.isFile()) {
      files.push(rel);
    }
  }
  return files.sort();
}

async function computeShortSha256(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 4)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function pwaPrecacheManifestPlugin(): Plugin {
  let rootDir = '';
  let configuredOutDir = '../ielts8';
  let resolvedOutDir: string | null = null;

  return {
    name: 'ielts8-pwa-precache-manifest',
    apply: 'build',
    configResolved(config) {
      rootDir = config.root;
      configuredOutDir = config.build.outDir;
    },
    writeBundle(outputOptions) {
      if (outputOptions.dir) {
        resolvedOutDir = outputOptions.dir;
      }
    },
    async closeBundle() {
      const fsModuleId = ['node', 'fs'].join(':');
      const pathModuleId = ['node', 'path'].join(':');
      const fs = (await import(/* @vite-ignore */ fsModuleId)) as NodeFsModule;
      const path = (await import(/* @vite-ignore */ pathModuleId)) as NodePathModule;

      const outDir = resolvedOutDir
        ? path.resolve(resolvedOutDir)
        : path.resolve(rootDir, configuredOutDir);
      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const assetFiles = collectRelativeFiles(fs, path, path.join(outDir, 'assets'));
      const assetUrls = assetFiles.map((file) => `${APP_BASE_PATH}assets/${file}`);
      const precacheUrls = Array.from(new Set([...BASE_PRECACHE_URLS, ...assetUrls]));

      const indexPath = path.join(outDir, 'index.html');
      const indexHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
      const buildHash = await computeShortSha256(`${precacheUrls.join('\n')}\n${indexHtml}`);
      const cacheName = `ielts8-shell-${buildHash}`;

      const swSource = fs.readFileSync(swPath, 'utf8');
      const serializedUrls = precacheUrls.map((u) => `  '${u}',`).join('\n');

      const updatedSw = swSource
        .replace(
          /const CACHE_NAME = ['"][^'"]+['"];/,
          `const CACHE_NAME = '${cacheName}';`
        )
        .replace(
          /const PRECACHE_URLS = \[[\s\S]*?\];/,
          `const PRECACHE_URLS = [\n${serializedUrls}\n];`
        );

      fs.writeFileSync(swPath, updatedSw, 'utf8');
    },
  };
}

export default defineConfig({
  base: APP_BASE_PATH,
  plugins: [react(), tailwindcss(), pwaPrecacheManifestPlugin()],
  build: {
    outDir: '../ielts8',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@supabase/')) {
            return 'supabase';
          }
          if (
            id.includes('node_modules/motion/') ||
            id.includes('node_modules/framer-motion/') ||
            id.includes('node_modules/motion-dom/') ||
            id.includes('node_modules/motion-utils/')
          ) {
            return 'motion';
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules/lucide-react/')
          ) {
            return 'vendor';
          }
          if (id.includes('clickLexicon.json')) {
            return 'click-lexicon';
          }
          if (id.includes('/src/data/')) {
            return 'vocab-data';
          }
          return undefined;
        },
      },
    },
  },
});
