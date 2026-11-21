require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./src/config/db');

async function run() {
  console.log('Target database:', new URL(process.env.DATABASE_URL).host);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const dir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();

  const applied = new Set(
    (await pool.query('SELECT name FROM public.schema_migrations')).rows.map(
      (row) => row.name
    )
  );

  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query(
        'INSERT INTO public.schema_migrations (name) VALUES ($1)',
        [file]
      );
      await client.query('COMMIT');
      console.log('Applied', file);
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Failed', file, error.message);
      process.exitCode = 1;
      break;
    } finally {
      client.release();
    }
  }

  await pool.end();
}

run();
