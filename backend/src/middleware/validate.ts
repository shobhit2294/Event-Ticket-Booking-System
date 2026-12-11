import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { HttpError } from '../shared/errors.js';

export function validateBody(schema: ZodType): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      next(new HttpError(400, result.error.issues.map((issue) => issue.message).join(' '), 'VALIDATION_ERROR'));
      return;
    }
    request.body = result.data;
    next();
  };
}
