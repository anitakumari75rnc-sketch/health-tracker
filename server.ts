import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import Database from 'better-sqlite3';
import cors from 'cors';
import morgan from 'morgan';

const app = express();
const PORT = 3000;

// Database Setup
const db = new Database('health.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS daily_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE,
    steps INTEGER DEFAULT 0,
    water INTEGER DEFAULT 0,
    sleep REAL DEFAULT 0
  )
`);

// Seed Data
const seedData = [
  { date: '2026-04-01', steps: 7500, water: 1800, sleep: 7.5 },
  { date: '2026-04-02', steps: 9200, water: 2100, sleep: 6.8 },
  { date: '2026-04-03', steps: 8400, water: 1500, sleep: 7.2 },
  { date: '2026-04-04', steps: 10500, water: 2500, sleep: 8.0 },
  { date: '2026-04-05', steps: 8432, water: 1500, sleep: 7.25 },
];

const checkSeed = db.prepare('SELECT COUNT(*) as count FROM daily_metrics').get() as { count: number };
if (checkSeed.count === 0) {
  const insert = db.prepare('INSERT INTO daily_metrics (date, steps, water, sleep) VALUES (?, ?, ?, ?)');
  seedData.forEach(d => insert.run(d.date, d.steps, d.water, d.sleep));
}

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// API Routes
app.get('/api/metrics', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM daily_metrics ORDER BY date DESC LIMIT 30').all();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

app.post('/api/metrics', (req, res) => {
  const { date, steps, water, sleep } = req.body;
  
  if (!date) {
    return res.status(400).json({ error: 'Date is required' });
  }

  try {
    const insert = db.prepare(`
      INSERT INTO daily_metrics (date, steps, water, sleep)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        steps = excluded.steps,
        water = excluded.water,
        sleep = excluded.sleep
    `);
    insert.run(date, steps || 0, water || 0, sleep || 0);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save metrics' });
  }
});

// Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
