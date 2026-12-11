import jwt from 'jsonwebtoken';
import { HttpError } from '../shared/errors.js';
export function authenticate(service, jwtSecret) {
    return (request, _response, next) => {
        const authorization = request.header('authorization');
        if (!authorization?.startsWith('Bearer ')) {
            next(new HttpError(401, 'Sign in to continue.', 'AUTHENTICATION_REQUIRED'));
            return;
        }
        try {
            const payload = jwt.verify(authorization.slice(7), jwtSecret);
            if (typeof payload === 'string' || !payload.sub)
                throw new Error('Token subject missing');
            const user = service.getUserById(payload.sub);
            if (!user)
                throw new Error('User no longer exists');
            request.user = user;
            next();
        }
        catch {
            next(new HttpError(401, 'Your session is invalid or has expired. Please sign in again.', 'INVALID_TOKEN'));
        }
    };
}
//# sourceMappingURL=authenticate.js.map