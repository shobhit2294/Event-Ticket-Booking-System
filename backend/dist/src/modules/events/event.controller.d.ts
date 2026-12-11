import type { RequestHandler } from 'express';
import type { EventService } from './event.service.js';
export declare function listEventsController(service: EventService): RequestHandler;
export declare const searchEventsController: typeof listEventsController;
export declare function getEventController(service: EventService): RequestHandler;
export declare function createEventController(service: EventService): RequestHandler;
export declare function updateEventController(service: EventService): RequestHandler;
export declare function deleteEventController(service: EventService): RequestHandler;
export declare function addSeatsController(service: EventService): RequestHandler;
