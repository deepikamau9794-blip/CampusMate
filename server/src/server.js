import app from './app.js';
import { config } from './config/env.js';
import { getDbConnection } from './config/db.js';
import { runMigrations } from './db/migrate.js';

async function startServer() {
  try {
    console.log('[Server] Connecting to database...');
    await getDbConnection();
    await runMigrations();

    const server = app.listen(config.port, () => {
      console.log(`\n======================================================`);
      console.log(`🚀 CampusMate API Server running on port ${config.port}`);
      console.log(`🌐 Health check: http://localhost:${config.port}/api/health`);
      console.log(`🔧 Mode: ${config.nodeEnv}`);
      console.log(`======================================================\n`);
    });

    return server;
  } catch (error) {
    console.error('[Server Start Error] Failed to start CampusMate server:', error);
    process.exit(1);
  }
}

startServer();
