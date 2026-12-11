import { AuthRepository } from './auth.repository.js';
import type { AuthResult, RegistrationResult, User } from './auth.types.js';
import { type EmailNotificationService } from '../notifications/notificationEmail.service.js';
export declare class AuthService {
    private readonly repository;
    private readonly jwtSecret;
    private readonly notifications;
    constructor(repository: AuthRepository, jwtSecret: string, notifications?: EmailNotificationService);
    register(input: {
        name: string;
        email: string;
        password: string;
    }): Promise<RegistrationResult>;
    login(input: {
        email: string;
        password: string;
    }): Promise<AuthResult>;
    getUserById(id: string): User | undefined;
    createAdmin(email: string, name: string, passwordHash: string): User;
    private createAuthResult;
}
