import { z } from 'zod';
export const bookTicketsSchema = z.object({
    tickets: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
});
//# sourceMappingURL=booking.schemas.js.map