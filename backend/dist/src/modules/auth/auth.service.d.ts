import { AuthRepository } from './auth.repository.js';
import type { AuthResult, User } from './auth.types.js';
export declare class AuthService {
    private readonly repository;
    private readonly jwtSecret;
    constructor(repository: AuthRepository, jwtSecret: string);
    register(input: {
        name: string;
        email: string;
        password: string;
    }): Promise<AuthResult>;
    login(input: {
        email: string;
        password: string;
    }): Promise<AuthResult>;
    getUserById(id: string): User | undefined;
    createAdmin(email: string, name: string, passwordHash: string): User;
    private createAuthResult;
}
