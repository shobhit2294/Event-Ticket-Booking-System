import type { RequestHandler } from 'express';
import type { BookingService } from './booking.service.js';
export declare function bookController(service: BookingService): RequestHandler;
export declare function listMyBookingsController(service: BookingService): RequestHandler;
export declare function cancelBookingController(service: BookingService): RequestHandler;
