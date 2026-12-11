import type { RequestHandler } from 'express';
import { HttpError } from '../shared/errors.js';

export const authorizeAdmin: RequestHandler = (request, _response, next) => {
  if (request.user?.role !== 'admin') {
    next(new HttpError(403, 'Administrator access is required.', 'ADMIN_REQUIRED'));
    return;
  }
  next();
};
