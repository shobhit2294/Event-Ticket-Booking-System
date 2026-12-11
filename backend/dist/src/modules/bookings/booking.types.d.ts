export type BookingStatus = 'confirmed' | 'cancelled';
export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    eventCode: string;
    eventName: string;
    venue: string;
    startsAt: string;
    tickets: number;
    unitPrice: number;
    totalPrice: number;
    bookedAt: string;
    status: BookingStatus;
}
export interface BookingRow {
    id: string;
    user_id: string;
    event_id: string;
    event_code: string;
    event_name: string;
    venue: string;
    starts_at: string;
    tickets: number;
    unit_price_cents: number;
    total_price_cents: number;
    booked_at: string;
    status: BookingStatus;
}
