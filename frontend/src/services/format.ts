import type { EventCategory } from '../types';

export function formatDate(value: string, options: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const categoryNames: Record<EventCategory, string> = {
  concert: 'Live music',
  conference: 'Ideas & culture',
  sports: 'Sports',
  theatre: 'Theatre',
  other: 'Gatherings',
};

export const categoryThemes: Record<EventCategory, string> = {
  concert: 'event-art--concert',
  conference: 'event-art--conference',
  sports: 'event-art--sports',
  theatre: 'event-art--theatre',
  other: 'event-art--other',
};
