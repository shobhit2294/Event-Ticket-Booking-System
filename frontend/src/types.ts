export type UserRole = 'user' | 'admin';
export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre' | 'other';
export type BookingStatus = 'confirmed' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: number;
  ticketPriceCents: number;
  seatsAvailable: number;
  totalSeats: number;
  ticketsSold: number;
  createdAt: string;
}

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
