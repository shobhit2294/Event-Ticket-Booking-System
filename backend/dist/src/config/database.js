import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
const migrationDirectory = fileURLToPath(new URL('../db/migrations/', import.meta.url));
function applyMigrations(database) {
    database.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`);
    const migrations = readdirSync(migrationDirectory)
        .filter((filename) => /^\d+.*\.sql$/.test(filename))
        .sort((left, right) => left.localeCompare(right));
    const hasMigration = database.prepare('SELECT 1 FROM schema_migrations WHERE version = ?');
    const recordMigration = database.prepare('INSERT INTO schema_migrations (version) VALUES (?)');
    for (const filename of migrations) {
        if (hasMigration.get(filename))
            continue;
        const sql = readFileSync(resolve(migrationDirectory, filename), 'utf8');
        database.transaction(() => {
            database.exec(sql);
            recordMigration.run(filename);
        })();
    }
}
export function createDatabase(filename = process.env.DATABASE_PATH ?? 'data/event-booking.sqlite') {
    const databasePath = filename === ':memory:' || isAbsolute(filename) ? filename : resolve(process.cwd(), filename);
    if (databasePath !== ':memory:')
        mkdirSync(dirname(databasePath), { recursive: true });
    const database = new Database(databasePath);
    database.pragma('foreign_keys = ON');
    database.pragma('busy_timeout = 5000');
    if (databasePath !== ':memory:')
        database.pragma('journal_mode = WAL');
    applyMigrations(database);
    return database;
}
//# sourceMappingURL=database.js.map