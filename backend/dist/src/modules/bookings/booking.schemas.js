import { z } from 'zod';
export const bookTicketsSchema = z.object({
    tickets: z.number().int().min(1).max(100),
});
//# sourceMappingURL=booking.schemas.js.map