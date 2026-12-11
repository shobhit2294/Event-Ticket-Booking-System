import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { loginController, registerController } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.schemas.js';
export function createAuthRouter(service) {
    const router = Router();
    router.post('/register', validateBody(registerSchema), registerController(service));
    router.post('/login', validateBody(loginSchema), loginController(service));
    return router;
}
//# sourceMappingURL=auth.routes.js.map