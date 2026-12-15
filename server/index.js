import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import itemsRoutes from './routes/items.js';
import requestsRoutes from './routes/requests.js';
import needsRoutes from './routes/needs.js';
import historyRoutes from './routes/history.js';
import { seedIfEmpty } from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const distIndex = path.join(distDir, 'index.html');

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors(
    allowedOrigins.length > 0
      ? {
          origin: allowedOrigins,
          credentials: true,
        }
      : undefined
  )
);
app.use(express.json());

// Auto-seed demo data on fresh/ephemeral environments (e.g., Render free tier)
seedIfEmpty();

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/needs', needsRoutes);
app.use('/api/history', historyRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// JSON 404 for unknown API endpoints
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve built React frontend in production / Render single-service deployment
if (fs.existsSync(distIndex)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    res.sendFile(distIndex);
  });
}

// Central error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
  const publicUrl = process.env.RENDER_EXTERNAL_URL || `port ${PORT}`;
  console.log(`ShareHub server running on ${publicUrl}`);
});
