import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

export type SqliteDatabase = InstanceType<typeof Database>;

const migrationPath = fileURLToPath(new URL('../db/migrations/001_initial.sql', import.meta.url));
const migrationSql = readFileSync(migrationPath, 'utf8');

export function createDatabase(filename = process.env.DATABASE_PATH ?? 'data/event-booking.sqlite'): SqliteDatabase {
  const databasePath = filename === ':memory:' || isAbsolute(filename) ? filename : resolve(process.cwd(), filename);
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true });

  const database = new Database(databasePath);
  database.pragma('foreign_keys = ON');
  database.pragma('busy_timeout = 5000');
  if (databasePath !== ':memory:') database.pragma('journal_mode = WAL');
  database.exec(migrationSql);
  return database;
}
