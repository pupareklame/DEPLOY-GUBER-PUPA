import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const primaryKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY_ || '';
    
    // Gabungkan semua kunci dari env dan process.env
    const allEnv = { ...process.env, ...env };
    const keysArray = Object.keys(allEnv)
      .filter(key => key.startsWith('GEMINI_API_KEY'))
      .map(key => allEnv[key])
      .filter(val => val && val.trim() !== '');

    if (keysArray.length === 0 && primaryKey) {
      keysArray.push(primaryKey);
    }
    
    // Pastikan tidak ada duplikat
    const finalKeys = [...new Set(keysArray)].filter(k => k && k.trim() !== "");

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        headers: {
          'Content-Security-Policy': "frame-ancestors *",
          'X-Frame-Options': 'ALLOWALL'
        }
      },
      plugins: [react()],
      define: {
        'process.env.GEMINI_API_KEY': JSON.stringify(primaryKey),
        'process.env.GEMINI_API_KEYS': JSON.stringify(finalKeys)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
