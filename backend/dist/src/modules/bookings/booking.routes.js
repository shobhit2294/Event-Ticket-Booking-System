import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validateBody } from '../../middleware/validate.js';
import { bookController, cancelBookingController, listMyBookingsController } from './booking.controller.js';
import { bookTicketsSchema } from './booking.schemas.js';
export function createBookingRouter(service, authService, jwtSecret) {
    const router = Router();
    const requireAuth = authenticate(authService, jwtSecret);
    router.get('/me', requireAuth, listMyBookingsController(service));
    router.post('/:id/cancel', requireAuth, cancelBookingController(service));
    return router;
}
export function registerBookingRoutes(eventRouter, service, authService, jwtSecret) {
    eventRouter.post('/:id/book', authenticate(authService, jwtSecret), validateBody(bookTicketsSchema), bookController(service));
}
//# sourceMappingURL=booking.routes.js.map