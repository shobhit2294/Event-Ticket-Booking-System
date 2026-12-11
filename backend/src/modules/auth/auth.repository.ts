import { randomUUID } from 'node:crypto';
import type { SqliteDatabase } from '../../config/database.js';
import type { User, UserRole, UserRow } from './auth.types.js';

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

export class AuthRepository {
  constructor(private readonly database: SqliteDatabase) {}

  findByEmail(email: string): (UserRow & { password_hash: string }) | undefined {
    return this.database.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
  }

  findById(id: string): User | undefined {
    const row = this.database.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row ? toUser(row) : undefined;
  }

  createUser(input: { name: string; email: string; passwordHash: string; role?: UserRole }): User {
    const id = randomUUID();
    this.database.prepare(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    ).run(id, input.name, input.email, input.passwordHash, input.role ?? 'user');
    return this.findById(id)!;
  }

  setAdminCredentials(email: string, passwordHash: string): void {
    this.database.prepare("UPDATE users SET role = 'admin', password_hash = ? WHERE email = ?").run(passwordHash, email);
  }
}
