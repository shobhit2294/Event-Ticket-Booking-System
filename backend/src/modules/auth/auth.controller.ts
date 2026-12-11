import type { RequestHandler } from 'express';
import type { AuthService } from './auth.service.js';

export function registerController(service: AuthService): RequestHandler {
  return async (request, response, next) => {
    try {
      const result = await service.register(request.body);
      response.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };
}

export function loginController(service: AuthService): RequestHandler {
  return async (request, response, next) => {
    try {
      response.json(await service.login(request.body));
    } catch (error) {
      next(error);
    }
  };
}
