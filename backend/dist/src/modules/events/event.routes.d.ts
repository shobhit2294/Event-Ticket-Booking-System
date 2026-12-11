import { Router } from 'express';
import type { AuthService } from '../auth/auth.service.js';
import type { EventService } from './event.service.js';
export declare function createEventRouter(eventService: EventService, authService: AuthService, jwtSecret: string): Router;
