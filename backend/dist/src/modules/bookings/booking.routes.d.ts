import { Router } from 'express';
import type { AuthService } from '../auth/auth.service.js';
import type { BookingService } from './booking.service.js';
export declare function createBookingRouter(service: BookingService, authService: AuthService, jwtSecret: string): Router;
export declare function registerBookingRoutes(eventRouter: Router, service: BookingService, authService: AuthService, jwtSecret: string): void;
