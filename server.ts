import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  console.log('Server Env Keys:', Object.keys(process.env).filter(k => k.startsWith('GEMINI_API_KEY')));
  console.log('Primary Key Length:', (process.env.GEMINI_API_KEY || '').length);

  // Middleware to allow framing from Google Sites
  app.use((req, res, next) => {
    // Explicitly allow framing
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    res.setHeader('Content-Security-Policy', "frame-ancestors *");
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    // Remove headers that might block framing
    res.removeHeader('X-Frame-Options'); 
    
    next();
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', async (req, res) => {
      try {
        const fs = await import("fs");
        const indexPath = path.join(distPath, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf8');
        
        // Inject environment variables for the client
        const envConfig = {
          GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY_ || '',
          GEMINI_API_KEYS: Object.keys(process.env)
            .filter(key => key.startsWith('GEMINI_API_KEY'))
            .map(key => process.env[key])
            .filter(val => val && val.trim() !== '')
        };
        
        const configScript = `<script>window.ENV_CONFIG = ${JSON.stringify(envConfig)};</script>`;
        html = html.replace('<head>', `<head>${configScript}`);
        
        res.send(html);
      } catch (err) {
        res.sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
