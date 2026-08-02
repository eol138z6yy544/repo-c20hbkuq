import express from 'express';
import cors from 'cors';
import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/mineclone',
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS worlds (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      blocks JSONB NOT NULL DEFAULT '{}',
      player JSONB,
      tasks JSONB,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/worlds', async (_req, res) => {
  const result = await pool.query(
    'SELECT id, name, created_at, updated_at FROM worlds ORDER BY updated_at DESC'
  );
  res.json(result.rows);
});

app.get('/api/worlds/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM worlds WHERE id = $1', [req.params.id]);
  if (result.rowCount === 0) return res.status(404).json({ error: 'not found' });
  res.json(result.rows[0]);
});

app.post('/api/worlds', async (req, res) => {
  const { name, blocks, player, tasks } = req.body;
  const result = await pool.query(
    'INSERT INTO worlds (name, blocks, player, tasks) VALUES ($1, $2, $3, $4) RETURNING *',
    [name || 'Unnamed', JSON.stringify(blocks || {}), player ? JSON.stringify(player) : null, tasks ? JSON.stringify(tasks) : null]
  );
  res.status(201).json(result.rows[0]);
});

app.put('/api/worlds/:id', async (req, res) => {
  const { name, blocks, player, tasks } = req.body;
  const result = await pool.query(
    'UPDATE worlds SET name = $1, blocks = $2, player = $3, tasks = $4, updated_at = NOW() WHERE id = $5 RETURNING *',
    [name, JSON.stringify(blocks || {}), player ? JSON.stringify(player) : null, tasks ? JSON.stringify(tasks) : null, req.params.id]
  );
  if (result.rowCount === 0) return res.status(404).json({ error: 'not found' });
  res.json(result.rows[0]);
});

app.delete('/api/worlds/:id', async (req, res) => {
  await pool.query('DELETE FROM worlds WHERE id = $1', [req.params.id]);
  res.status(204).send();
});

await initDb();
app.listen(PORT, () => {
  console.log(`Mine Clone server listening on http://localhost:${PORT}`);
});
