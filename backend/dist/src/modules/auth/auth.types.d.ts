export type UserRole = 'user' | 'admin';
export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}
export interface UserRow {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    role: UserRole;
    created_at: string;
}
export interface AuthResult {
    token: string;
    user: User;
}
export interface RegistrationResult extends AuthResult {
    registrationNotificationSent: boolean;
}
