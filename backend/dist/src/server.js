import 'dotenv/config';
import { createApp } from './app.js';
import { createDatabase } from './config/database.js';
import { seedAdministratorFromEnvironment } from './modules/auth/seedAdministrator.js';
const port = Number(process.env.PORT ?? 5000);
const database = createDatabase();
await seedAdministratorFromEnvironment(database);
const app = createApp(database);
const server = app.listen(port, () => {
    console.log(`Event booking API listening on http://localhost:${port}`);
});
function shutdown() {
    server.close(() => {
        database.close();
        process.exit(0);
    });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
//# sourceMappingURL=server.js.map