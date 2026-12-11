import Database from 'better-sqlite3';
export type SqliteDatabase = InstanceType<typeof Database>;
export declare function createDatabase(filename?: string): SqliteDatabase;
