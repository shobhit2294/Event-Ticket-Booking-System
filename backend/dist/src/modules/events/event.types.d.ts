export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre' | 'other';
export interface EventInput {
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    startsAt: string;
    ticketPrice: number;
    seatsAvailable: number;
}
export interface EventSearch {
    q?: string;
    name?: string;
    venue?: string;
    category?: EventCategory;
    from?: string;
    to?: string;
    minPrice?: number;
    maxPrice?: number;
}
export interface EventItem extends EventInput {
    id: string;
    ticketPriceCents: number;
    totalSeats: number;
    ticketsSold: number;
    createdAt: string;
}
export interface EventRow {
    id: string;
    event_code: string;
    name: string;
    venue: string;
    category: EventCategory;
    starts_at: string;
    ticket_price_cents: number;
    seats_available: number;
    total_seats: number;
    half_sold_notified: number;
    created_at: string;
}
