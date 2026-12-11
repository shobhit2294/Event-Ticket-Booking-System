import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validateBody } from '../../middleware/validate.js';
import type { AuthService } from '../auth/auth.service.js';
import type { BookingService } from './booking.service.js';
import { bookController, cancelBookingController, listMyBookingsController } from './booking.controller.js';
import { bookTicketsSchema } from './booking.schemas.js';

export function createBookingRouter(service: BookingService, authService: AuthService, jwtSecret: string): Router {
  const router = Router();
  const requireAuth = authenticate(authService, jwtSecret);
  router.get('/me', requireAuth, listMyBookingsController(service));
  router.post('/:id/cancel', requireAuth, cancelBookingController(service));
  return router;
}

export function registerBookingRoutes(
  eventRouter: Router,
  service: BookingService,
  authService: AuthService,
  jwtSecret: string,
): void {
  eventRouter.post('/:id/book', authenticate(authService, jwtSecret), validateBody(bookTicketsSchema), bookController(service));
}
