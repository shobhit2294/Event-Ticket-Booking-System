import { HttpError } from './errors.js';
export function toCents(amount) {
    if (!Number.isFinite(amount) || amount < 0) {
        throw new HttpError(400, 'Ticket price must be a nonnegative amount.');
    }
    const cents = Math.round((amount + Number.EPSILON) * 100);
    if (!Number.isSafeInteger(cents))
        throw new HttpError(400, 'Ticket price is outside the supported range.');
    return cents;
}
export function fromCents(cents) {
    return Number((cents / 100).toFixed(2));
}
//# sourceMappingURL=money.js.map