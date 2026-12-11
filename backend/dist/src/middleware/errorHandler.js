import { ZodError } from 'zod';
import { HttpError } from '../shared/errors.js';
export const errorHandler = (error, _request, response, _next) => {
    if (error instanceof HttpError) {
        response.status(error.statusCode).json({ message: error.message, ...(error.code ? { code: error.code } : {}) });
        return;
    }
    if (error instanceof ZodError) {
        response.status(400).json({ message: error.issues.map((issue) => issue.message).join(' '), code: 'VALIDATION_ERROR' });
        return;
    }
    if (error instanceof SyntaxError && 'body' in error) {
        response.status(400).json({ message: 'Request body contains invalid JSON.', code: 'INVALID_JSON' });
        return;
    }
    console.error(error);
    response.status(500).json({ message: 'Something went wrong. Please try again.', code: 'INTERNAL_ERROR' });
};
//# sourceMappingURL=errorHandler.js.map