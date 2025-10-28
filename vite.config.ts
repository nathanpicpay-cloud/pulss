import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      root: 'src', // Set the root to 'src' for Vite to serve from there
      publicDir: '../public', // Specify the public directory relative to the root
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // Exponha a variável de ambiente com o prefixo VITE_ para o cliente
        'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(env.VITE_GEMINI_API_KEY),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, './src'), // Alias '@' to the new src directory
        }
      },
      build: {
        outDir: '../dist', // Output build files to a 'dist' folder at the project root
        emptyOutDir: true,
      }
    };
});