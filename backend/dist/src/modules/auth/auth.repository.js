import { randomUUID } from 'node:crypto';
function toUser(row) {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        createdAt: row.created_at,
    };
}
export class AuthRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    findByEmail(email) {
        return this.database.prepare('SELECT * FROM users WHERE email = ?').get(email);
    }
    findById(id) {
        const row = this.database.prepare('SELECT * FROM users WHERE id = ?').get(id);
        return row ? toUser(row) : undefined;
    }
    createUser(input) {
        const id = randomUUID();
        this.database.prepare('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)').run(id, input.name, input.email, input.passwordHash, input.role ?? 'user');
        return this.findById(id);
    }
    setAdminCredentials(email, passwordHash) {
        this.database.prepare("UPDATE users SET role = 'admin', password_hash = ? WHERE email = ?").run(passwordHash, email);
    }
}
//# sourceMappingURL=auth.repository.js.map