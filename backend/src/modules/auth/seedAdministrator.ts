import bcrypt from 'bcryptjs';
import type { SqliteDatabase } from '../../config/database.js';
import { AuthRepository } from './auth.repository.js';

export async function seedAdministratorFromEnvironment(database: SqliteDatabase): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');

  const repository = new AuthRepository(database);
  const passwordHash = await bcrypt.hash(password, 10);
  const existing = repository.findByEmail(email);
  if (existing) {
    repository.setAdminCredentials(email, passwordHash);
    return;
  }

  repository.createUser({ name: 'Event Administrator', email, passwordHash, role: 'admin' });
  console.log(`Created administrator account for ${email}.`);
}
