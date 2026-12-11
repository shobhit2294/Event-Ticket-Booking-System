import type { RequestHandler } from 'express';
import { HttpError } from '../../shared/errors.js';
import type { EventService } from './event.service.js';
import { searchSchema } from './event.schemas.js';

export function listEventsController(service: EventService): RequestHandler {
  return (request, response, next) => {
    try {
      const parsed = searchSchema.safeParse(request.query);
      if (!parsed.success) throw new HttpError(400, 'Search filters are invalid.', 'VALIDATION_ERROR');
      response.json({ events: service.list(parsed.data) });
    } catch (error) {
      next(error);
    }
  };
}

export function listManagedEventsController(service: EventService): RequestHandler {
  return (_request, response, next) => {
    try {
      response.json({ events: service.listAll() });
    } catch (error) {
      next(error);
    }
  };
}

export const searchEventsController = listEventsController;

export function getEventController(service: EventService): RequestHandler {
  return (request, response, next) => {
    try {
      response.json({ event: service.getById(String(request.params.id)) });
    } catch (error) {
      next(error);
    }
  };
}

export function createEventController(service: EventService): RequestHandler {
  return (request, response, next) => {
    try {
      response.status(201).json({ event: service.create(request.body) });
    } catch (error) {
      next(error);
    }
  };
}

export function updateEventController(service: EventService): RequestHandler {
  return (request, response, next) => {
    try {
      response.json({ event: service.update(String(request.params.id), request.body) });
    } catch (error) {
      next(error);
    }
  };
}

export function deleteEventController(service: EventService): RequestHandler {
  return (request, response, next) => {
    try {
      service.delete(String(request.params.id));
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export function addSeatsController(service: EventService): RequestHandler {
  return (request, response, next) => {
    try {
      response.json({ event: service.addSeats(String(request.params.id), request.body.seats) });
    } catch (error) {
      next(error);
    }
  };
}
