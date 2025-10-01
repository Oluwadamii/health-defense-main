import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema.js';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

const DATABASE_PATH = process.env.DATABASE_URL || './data/cyberguard.db';

// Ensure data directory exists
async function ensureDataDirectory() {
  try {
    const dir = dirname(DATABASE_PATH);
    await mkdir(dir, { recursive: true });
  } catch (error) {
    // Directory might already exist, ignore
  }
}

// Create SQLite connection
await ensureDataDirectory();
const sqlite = new Database(DATABASE_PATH);

// Enable WAL mode for better concurrency
sqlite.pragma('journal_mode = WAL');

// Initialize Drizzle ORM
export const db = drizzle(sqlite, { schema });

// Health check function
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const result = sqlite.prepare('SELECT 1 as ok').get() as { ok: number };
    if (result.ok === 1) {
      console.log('✅ Database connection successful');
      console.log(`📁 Database location: ${DATABASE_PATH}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing database...');
  sqlite.close();
  process.exit(0);
});

