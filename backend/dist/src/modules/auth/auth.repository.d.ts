import type { SqliteDatabase } from '../../config/database.js';
import type { User, UserRole, UserRow } from './auth.types.js';
export declare class AuthRepository {
    private readonly database;
    constructor(database: SqliteDatabase);
    findByEmail(email: string): (UserRow & {
        password_hash: string;
    }) | undefined;
    findById(id: string): User | undefined;
    createUser(input: {
        name: string;
        email: string;
        passwordHash: string;
        role?: UserRole;
    }): User;
    setAdminCredentials(email: string, passwordHash: string): void;
}
