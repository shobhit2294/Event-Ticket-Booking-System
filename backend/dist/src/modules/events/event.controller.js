import { HttpError } from '../../shared/errors.js';
import { searchSchema } from './event.schemas.js';
export function listEventsController(service) {
    return (request, response, next) => {
        try {
            const parsed = searchSchema.safeParse(request.query);
            if (!parsed.success)
                throw new HttpError(400, 'Search filters are invalid.', 'VALIDATION_ERROR');
            response.json({ events: service.list(parsed.data) });
        }
        catch (error) {
            next(error);
        }
    };
}
export function listManagedEventsController(service) {
    return (_request, response, next) => {
        try {
            response.json({ events: service.listAll() });
        }
        catch (error) {
            next(error);
        }
    };
}
export const searchEventsController = listEventsController;
export function getEventController(service) {
    return (request, response, next) => {
        try {
            response.json({ event: service.getById(String(request.params.id)) });
        }
        catch (error) {
            next(error);
        }
    };
}
export function createEventController(service) {
    return (request, response, next) => {
        try {
            response.status(201).json({ event: service.create(request.body) });
        }
        catch (error) {
            next(error);
        }
    };
}
export function updateEventController(service) {
    return (request, response, next) => {
        try {
            response.json({ event: service.update(String(request.params.id), request.body) });
        }
        catch (error) {
            next(error);
        }
    };
}
export function deleteEventController(service) {
    return (request, response, next) => {
        try {
            service.delete(String(request.params.id));
            response.status(204).send();
        }
        catch (error) {
            next(error);
        }
    };
}
export function addSeatsController(service) {
    return (request, response, next) => {
        try {
            response.json({ event: service.addSeats(String(request.params.id), request.body.seats) });
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=event.controller.js.map