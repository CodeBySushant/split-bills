import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // The backend only allows requests from this port (CORS_ORIGIN).
  server: { port: 5173, strictPort: true },
});
