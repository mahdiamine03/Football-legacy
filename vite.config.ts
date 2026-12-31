import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'motion/react',
        'recharts',
        'clsx',
        'tailwind-merge',
      ],
    },
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (
                id.includes('node_modules/react/') ||
                id.includes('node_modules/react-dom/') ||
                id.includes('node_modules/scheduler/')
              ) {
                return 'vendor-react';
              }
              if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-') || id.includes('node_modules/victory-vendor')) {
                return 'vendor-charts';
              }
              if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
                return 'vendor-motion';
              }
              if (id.includes('node_modules/lucide-react')) {
                return 'vendor-icons';
              }
              return 'vendor';
            }
            if (id.includes('/src/data/')) {
              if (id.includes('Quiz') || id.includes('quiz') || id.includes('millionaireQuestions')) {
                return 'data-quiz';
              }
              if (
                id.includes('2026') ||
                id.includes('globalClubContacts')
              ) {
                return 'data-world-2026';
              }
              if (
                id.includes('timeTravelGenerator') ||
                id.includes('dynamicScenarios') ||
                id.includes('scenarios.ts') ||
                id.includes('whatIfGenerator') ||
                id.includes('scenarioPlayerProfiles') ||
                id.includes('lifestyleData')
              ) {
                return 'data-scenarios';
              }
              if (
                id.includes('verifiedHistories') ||
                id.includes('realLifeWikipediaDatabase') ||
                id.includes('recordsBook') ||
                id.includes('players.ts') ||
                id.includes('db.ts')
              ) {
                return 'data-historical';
              }
            }
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {
              ignored: [
                '**/*save*.json',
                '**/football_legacy*.json',
                '**/career_save*.json',
              ],
            },
    },
  };
});
