import express, { type Express } from 'express';
import cors from 'cors';
import type { SqliteDatabase } from './config/database.js';
import { AuthRepository } from './modules/auth/auth.repository.js';
import { AuthService } from './modules/auth/auth.service.js';
import { SmtpEmailNotificationService, type EmailNotificationService } from './modules/notifications/notificationEmail.service.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { EventRepository } from './modules/events/event.repository.js';
import { EventService } from './modules/events/event.service.js';
import { createEventRouter } from './modules/events/event.routes.js';
import { BookingRepository } from './modules/bookings/booking.repository.js';
import { BookingService } from './modules/bookings/booking.service.js';
import { createBookingRouter, registerBookingRoutes } from './modules/bookings/booking.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { seedDemoEvents } from './modules/events/seedEvents.js';

export interface AppOptions {
  jwtSecret?: string;
  seedDemoEvents?: boolean;
  emailNotifications?: EmailNotificationService;
}

export function createApp(database: SqliteDatabase, options: AppOptions = {}): Express {
  const jwtSecret = options.jwtSecret ?? process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set and contain at least 32 characters.');
  }
  if (options.seedDemoEvents ?? true) seedDemoEvents(database);

  const emailNotifications = options.emailNotifications ?? new SmtpEmailNotificationService();
  const authRepository = new AuthRepository(database);
  const authService = new AuthService(
    authRepository,
    jwtSecret,
    emailNotifications,
  );
  const eventRepository = new EventRepository(database);
  const eventService = new EventService(eventRepository);
  const bookingRepository = new BookingRepository(database);
  const bookingService = new BookingService(database, bookingRepository, eventRepository, emailNotifications);

  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
  app.use('/api/auth', createAuthRouter(authService));
  const eventsRouter = createEventRouter(eventService, authService, jwtSecret);
  registerBookingRoutes(eventsRouter, bookingService, authService, jwtSecret);
  app.use('/api/events', eventsRouter);
  app.use('/api/bookings', createBookingRouter(bookingService, authService, jwtSecret));
  app.use(errorHandler);
  return app;
}
