import type { RequestHandler } from 'express';
import type { BookingService } from './booking.service.js';

export function bookController(service: BookingService): RequestHandler {
  return (request, response, next) => {
    try {
      const booking = service.book(request.user!.id, String(request.params.id), request.body.tickets);
      response.status(201).json({ booking });
    } catch (error) {
      next(error);
    }
  };
}

export function listMyBookingsController(service: BookingService): RequestHandler {
  return (request, response) => {
    response.json({ bookings: service.listMine(request.user!.id) });
  };
}

export function cancelBookingController(service: BookingService): RequestHandler {
  return (request, response, next) => {
    try {
      response.json({ booking: service.cancel(request.user!.id, String(request.params.id)) });
    } catch (error) {
      next(error);
    }
  };
}
