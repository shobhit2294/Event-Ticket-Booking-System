import { z } from 'zod';
const categorySchema = z.enum(['concert', 'conference', 'sports', 'theatre', 'other']);
export const eventSchema = z.object({
    eventCode: z.string().trim().min(2).max(30),
    name: z.string().trim().min(2).max(120),
    venue: z.string().trim().min(2).max(160),
    category: categorySchema,
    startsAt: z.string().datetime({ offset: true }),
    ticketPrice: z.number().nonnegative().max(Number.MAX_SAFE_INTEGER / 100),
    seatsAvailable: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
});
export const addSeatsSchema = z.object({
    seats: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});
export const searchSchema = z.object({
    q: z.string().trim().max(120).optional(),
    name: z.string().trim().max(120).optional(),
    venue: z.string().trim().max(160).optional(),
    category: categorySchema.optional(),
    from: z.string().date().optional(),
    to: z.string().date().optional(),
    minPrice: z.coerce.number().finite().nonnegative().optional(),
    maxPrice: z.coerce.number().finite().nonnegative().optional(),
});
//# sourceMappingURL=event.schemas.js.map