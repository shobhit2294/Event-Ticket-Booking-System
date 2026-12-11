import { z } from 'zod';
export declare const eventSchema: z.ZodObject<{
    eventCode: z.ZodString;
    name: z.ZodString;
    venue: z.ZodString;
    category: z.ZodEnum<{
        concert: "concert";
        conference: "conference";
        sports: "sports";
        theatre: "theatre";
        other: "other";
    }>;
    startsAt: z.ZodString;
    ticketPrice: z.ZodNumber;
    seatsAvailable: z.ZodNumber;
}, z.core.$strip>;
export declare const addSeatsSchema: z.ZodObject<{
    seats: z.ZodNumber;
}, z.core.$strip>;
export declare const searchSchema: z.ZodObject<{
    q: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    venue: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodEnum<{
        concert: "concert";
        conference: "conference";
        sports: "sports";
        theatre: "theatre";
        other: "other";
    }>>;
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    minPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    maxPrice: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
