import { resolve } from 'path';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import react from '@vitejs/plugin-react';

const bryanPackages = [
  '@bryan-ai/logging',
  '@bryan-ai/shared',
  '@bryan-ai/event-bus',
  '@bryan-ai/configuration-service',
  '@bryan-ai/core-agent',
  '@bryan-ai/llm-runtime',
  '@bryan-ai/memory-system',
  '@bryan-ai/plugins-system',
  '@bryan-ai/automation',
  '@bryan-ai/voice',
  '@bryan-ai/vision',
];

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin({ exclude: bryanPackages })],
    build: {
      rollupOptions: {
        external: ['better-sqlite3'],
      },
    },
    resolve: {
      alias: { '@main': resolve('src/main') }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin({ exclude: bryanPackages })],
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer'),
        '@components': resolve('src/renderer/components'),
        '@hooks':      resolve('src/renderer/hooks'),
      }
    },
    plugins: [react()]
  }
});