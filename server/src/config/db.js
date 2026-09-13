import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { config } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pool = null;
let pglite = null;
let isEmbedded = false;

export async function getDbConnection() {
  if (pool) return { type: 'pg', client: pool };
  if (pglite) return { type: 'pglite', client: pglite };

  const dbUrl = config.databaseUrl;

  if (dbUrl && dbUrl !== 'embedded' && !dbUrl.startsWith('sqlite:')) {
    try {
      console.log(`[DB] Connecting to PostgreSQL at ${dbUrl.replace(/:[^:@]+@/, ':****@')}`);
      pool = new pg.Pool({
        connectionString: dbUrl,
        ssl: dbUrl.includes('neon.tech') || dbUrl.includes('supabase.co') 
          ? { rejectUnauthorized: false } 
          : false
      });

      // Test connection
      const res = await pool.query('SELECT NOW()');
      console.log('[DB] Connected successfully to external PostgreSQL at', res.rows[0].now);
      isEmbedded = false;
      return { type: 'pg', client: pool };
    } catch (err) {
      console.warn('[DB] Failed to connect to external PostgreSQL, falling back to embedded PostgreSQL:', err.message);
      pool = null;
    }
  }

  // Embedded PostgreSQL via PGlite
  console.log('[DB] Initializing embedded PostgreSQL (PGlite engine)...');
  const dataDir = path.resolve(__dirname, '../../data/pgdata');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  } else {
    // Remove stale postmaster.pid lock file if left over from a terminated process
    const pidFile = path.join(dataDir, 'postmaster.pid');
    if (fs.existsSync(pidFile)) {
      try {
        fs.unlinkSync(pidFile);
        console.log('[DB] Removed stale postmaster.pid lock file.');
      } catch (e) {
        console.warn('[DB] Could not remove pid file:', e.message);
      }
    }
  }

  try {
    pglite = new PGlite(dataDir);
    await pglite.waitReady;
  } catch (initErr) {
    console.warn('[DB] PGlite failed to mount existing directory, recovering state:', initErr.message);
    try {
      fs.rmSync(dataDir, { recursive: true, force: true });
      fs.mkdirSync(dataDir, { recursive: true });
      pglite = new PGlite(dataDir);
      await pglite.waitReady;
    } catch (retryErr) {
      console.warn('[DB] Falling back to memory-backed PGlite:', retryErr.message);
      pglite = new PGlite();
      await pglite.waitReady;
    }
  }
  console.log('[DB] Embedded PostgreSQL engine ready at', dataDir);
  isEmbedded = true;
  return { type: 'pglite', client: pglite };
}

/**
 * Universal query runner that works with both node-postgres (pg) and PGlite
 */
export async function query(text, params = []) {
  const db = await getDbConnection();
  
  try {
    if (db.type === 'pg') {
      const result = await db.client.query(text, params);
      return {
        rows: result.rows,
        rowCount: result.rowCount ?? result.rows.length
      };
    } else {
      // PGlite
      const result = await db.client.query(text, params);
      return {
        rows: result.rows || [],
        rowCount: result.affectedRows ?? (result.rows ? result.rows.length : 0)
      };
    }
  } catch (error) {
    console.error(`[DB Error] Query failed: "${text.slice(0, 100)}..."`, error.message);
    throw error;
  }
}

/**
 * Execute multi-statement SQL (such as schema.sql)
 */
export async function exec(sql) {
  const db = await getDbConnection();
  try {
    if (db.type === 'pg') {
      await db.client.query(sql);
    } else {
      await db.client.exec(sql);
    }
    return true;
  } catch (error) {
    console.error('[DB Error] Multi-statement exec failed:', error.message);
    throw error;
  }
}

export function isEmbeddedMode() {
  return isEmbedded;
}
