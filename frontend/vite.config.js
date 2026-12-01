import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Le frontend tourne sur le port 5173 (celui autorisé par le CORS du backend)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // "@/..." pointe vers src/ (utilisé par les composants shadcn/ui)
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: { port: 5173 },
});
