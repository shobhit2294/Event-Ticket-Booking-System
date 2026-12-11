import { type Express } from 'express';
import type { SqliteDatabase } from './config/database.js';
export interface AppOptions {
    jwtSecret?: string;
    seedDemoEvents?: boolean;
}
export declare function createApp(database: SqliteDatabase, options?: AppOptions): Express;
