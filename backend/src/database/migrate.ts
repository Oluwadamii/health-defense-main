import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

dotenv.config();

const DATABASE_PATH = process.env.DATABASE_URL || './data/cyberguard.db';

async function runMigrations() {
  try {
    // Ensure data directory exists
    const dir = dirname(DATABASE_PATH);
    await mkdir(dir, { recursive: true });

    const sqlite = new Database(DATABASE_PATH);
    const db = drizzle(sqlite);

    console.log('Running migrations...');
    console.log(`Database: ${DATABASE_PATH}`);

    await migrate(db, { migrationsFolder: './src/database/migrations' });
    
    console.log('✅ Migrations completed successfully');
    sqlite.close();
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();

