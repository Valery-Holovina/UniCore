require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function verify() {
  try {
    const tables = [
      'users',
      'announcements',
      'notifications',
      'grades',
      'achievements',
      'invitations',
      'groups',
      'lessons',
    ];

    for (const table of tables) {
      const result = await pool.query(
        `SELECT COUNT(*) FROM public."${table}"`
      );

      console.log(`${table}: ${result.rows[0].count} records`);
    }
  } catch (error) {
    console.error(error.message);
  } finally {
    await pool.end();
  }
}

verify();

