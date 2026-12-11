import { type Express } from 'express';
import type { SqliteDatabase } from './config/database.js';
import { type EmailNotificationService } from './modules/notifications/notificationEmail.service.js';
export interface AppOptions {
    jwtSecret?: string;
    seedDemoEvents?: boolean;
    emailNotifications?: EmailNotificationService;
}
export declare function createApp(database: SqliteDatabase, options?: AppOptions): Express;
