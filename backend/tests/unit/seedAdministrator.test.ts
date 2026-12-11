import bcrypt from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase, type SqliteDatabase } from '../../src/config/database.js';
import { AuthRepository } from '../../src/modules/auth/auth.repository.js';
import { seedAdministratorFromEnvironment } from '../../src/modules/auth/seedAdministrator.js';

const ADMIN_EMAIL = 'organizer@example.com';
const ADMIN_PASSWORD = 'updated-admin-password-2027';

describe('seedAdministratorFromEnvironment', () => {
  let database: SqliteDatabase;
  let previousEmail: string | undefined;
  let previousPassword: string | undefined;

  beforeEach(() => {
    previousEmail = process.env.ADMIN_EMAIL;
    previousPassword = process.env.ADMIN_PASSWORD;
    process.env.ADMIN_EMAIL = ADMIN_EMAIL;
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD;
    database = createDatabase(':memory:');
  });

  afterEach(() => {
    database.close();
    if (previousEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = previousEmail;
    if (previousPassword === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = previousPassword;
  });

  it('creates an admin account with a bcrypt password hash', async () => {
    await seedAdministratorFromEnvironment(database);

    const record = new AuthRepository(database).findByEmail(ADMIN_EMAIL);
    expect(record?.role).toBe('admin');
    expect(record?.password_hash).not.toBe(ADMIN_PASSWORD);
    expect(await bcrypt.compare(ADMIN_PASSWORD, record!.password_hash)).toBe(true);
  });

  it('updates the password hash when promoting an existing account', async () => {
    const repository = new AuthRepository(database);
    const oldPassword = 'existing-user-password';
    const user = repository.createUser({
      name: 'Existing User',
      email: ADMIN_EMAIL,
      passwordHash: await bcrypt.hash(oldPassword, 10),
    });

    await seedAdministratorFromEnvironment(database);

    const record = repository.findByEmail(ADMIN_EMAIL);
    expect(record?.id).toBe(user.id);
    expect(record?.role).toBe('admin');
    expect(await bcrypt.compare(ADMIN_PASSWORD, record!.password_hash)).toBe(true);
    expect(await bcrypt.compare(oldPassword, record!.password_hash)).toBe(false);
  });
});
