import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createDatabase } from '../config/database.js';
import { AuthRepository } from '../modules/auth/auth.repository.js';
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running npm run seed:admin.');
}
if (password.length < 12)
    throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
const database = createDatabase();
try {
    const repository = new AuthRepository(database);
    const existing = repository.findByEmail(email);
    if (existing) {
        repository.setRole(email, 'admin');
        console.log(`Promoted ${email} to administrator. The existing password is unchanged.`);
    }
    else {
        const passwordHash = await bcrypt.hash(password, 10);
        repository.createUser({ name: 'Event Administrator', email, passwordHash, role: 'admin' });
        console.log(`Created administrator account for ${email}.`);
    }
}
finally {
    database.close();
}
//# sourceMappingURL=seedAdmin.js.map