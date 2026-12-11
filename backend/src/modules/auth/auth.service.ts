import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError } from '../../shared/errors.js';
import { AuthRepository } from './auth.repository.js';
import type { AuthResult, RegistrationResult, User, UserRole } from './auth.types.js';
import { SmtpEmailNotificationService, type EmailNotificationService } from '../notifications/notificationEmail.service.js';

export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly jwtSecret: string,
    private readonly notifications: EmailNotificationService = new SmtpEmailNotificationService(),
  ) {}

  async register(input: { name: string; email: string; password: string }): Promise<RegistrationResult> {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if (name.length < 2) throw new HttpError(400, 'Name must be at least 2 characters long.');
    if (this.repository.findByEmail(email)) throw new HttpError(409, 'An account with this email already exists.');

    const passwordHash = await bcrypt.hash(input.password, 10);
    let user: User;
    try {
      user = this.repository.createUser({ name, email, passwordHash });
    } catch (error) {
      if (isUniqueConstraint(error)) throw new HttpError(409, 'An account with this email already exists.');
      throw error;
    }

    let registrationNotificationSent = false;
    try {
      registrationNotificationSent = await this.notifications.sendRegistrationNotification(user);
    } catch {
      console.error('Registration notification could not be sent. Check SMTP settings.');
    }
    return { ...this.createAuthResult(user), registrationNotificationSent };
  }

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const record = this.repository.findByEmail(email);
    if (!record || !(await bcrypt.compare(input.password, record.password_hash))) {
      throw new HttpError(401, 'Email or password is incorrect.');
    }
    const user: User = {
      id: record.id,
      name: record.name,
      email: record.email,
      role: record.role,
      createdAt: record.created_at,
    };
    return this.createAuthResult(user);
  }

  getUserById(id: string): User | undefined {
    return this.repository.findById(id);
  }

  createAdmin(email: string, name: string, passwordHash: string): User {
    return this.repository.createUser({ name, email, passwordHash, role: 'admin' as UserRole });
  }

  private createAuthResult(user: User): AuthResult {
    const token = jwt.sign({}, this.jwtSecret, { subject: user.id, expiresIn: '30d' });
    return { token, user };
  }
}

function isUniqueConstraint(error: unknown): boolean {
  return error instanceof Error && 'code' in error && String(error.code).includes('CONSTRAINT_UNIQUE');
}
