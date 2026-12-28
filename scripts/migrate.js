require('dotenv').config();
const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('../src/db/pool');
const env = require('../src/config/env');

async function migrate() {
  const conn = await pool.getConnection();
  try {
    const migrationsTable=env.DB_CLIENT==='mysql'
      ?'CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(190) PRIMARY KEY, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB'
      :'CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)';
    await conn.query(migrationsTable);
    const dir = env.DB_CLIENT==='sqlite'?path.join(__dirname,'../src/db/migrations/sqlite'):path.join(__dirname,'../src/db/migrations');
    const files = (await fs.readdir(dir)).filter(f => f.endsWith('.sql')).sort();
    for (const file of files) {
      const [rows] = await conn.execute('SELECT name FROM schema_migrations WHERE name = ?', [file]);
      if (rows.length) continue;
      const sql = await fs.readFile(path.join(dir, file), 'utf8');
      for (const statement of sql.split(';').map(s => s.trim()).filter(Boolean)) await conn.query(statement);
      await conn.execute('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
      console.log(`Applied ${file}`);
    }
  } finally { conn.release(); await pool.end(); }
}
migrate().catch(err => { console.error(err.message); process.exitCode = 1; });
