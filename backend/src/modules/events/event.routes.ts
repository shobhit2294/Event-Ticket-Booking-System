import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorizeAdmin } from '../../middleware/authorizeAdmin.js';
import { validateBody } from '../../middleware/validate.js';
import type { AuthService } from '../auth/auth.service.js';
import type { EventService } from './event.service.js';
import { addSeatsController, createEventController, deleteEventController, getEventController, listEventsController, listManagedEventsController, searchEventsController, updateEventController } from './event.controller.js';
import { addSeatsSchema, eventSchema } from './event.schemas.js';

export function createEventRouter(eventService: EventService, authService: AuthService, jwtSecret: string): Router {
  const router = Router();
  const requireAuth = authenticate(authService, jwtSecret);
  const requireAdmin = [requireAuth, authorizeAdmin];

  router.get('/search', searchEventsController(eventService));
  router.get('/manage', ...requireAdmin, listManagedEventsController(eventService));
  router.get('/', listEventsController(eventService));
  router.get('/:id', getEventController(eventService));
  router.post('/', ...requireAdmin, validateBody(eventSchema), createEventController(eventService));
  router.put('/:id', ...requireAdmin, validateBody(eventSchema), updateEventController(eventService));
  router.delete('/:id', ...requireAdmin, deleteEventController(eventService));
  router.post('/:id/add-seats', ...requireAdmin, validateBody(addSeatsSchema), addSeatsController(eventService));
  return router;
}
