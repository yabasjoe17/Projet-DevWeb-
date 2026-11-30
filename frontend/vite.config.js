import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le frontend tourne sur le port 5173 (celui autorisé par le CORS du backend)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
