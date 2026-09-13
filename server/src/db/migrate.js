import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec, getDbConnection } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations() {
  console.log('[Migration] Starting database migration...');
  try {
    await getDbConnection();
    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    await exec(schemaSql);

    console.log('[Migration] All database tables and indexes verified successfully.');
    return true;
  } catch (error) {
    console.error('[Migration Error] Database migration failed:', error);
    throw error;
  }
}

// Allow direct execution: node src/db/migrate.js
if (process.argv[1] && process.argv[1].endsWith('migrate.js')) {
  runMigrations()
    .then(() => {
      console.log('[Migration] Completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Migration] Failed:', err);
      process.exit(1);
    });
}
