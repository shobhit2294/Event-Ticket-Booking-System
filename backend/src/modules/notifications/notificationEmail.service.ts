import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import type { Booking } from '../bookings/booking.types.js';
import type { EventItem } from '../events/event.types.js';

export interface EmailNotificationService {
  sendRegistrationNotification(user: { name: string; email: string }): Promise<boolean>;
  sendBookingConfirmation(user: { name: string; email: string }, booking: Booking): Promise<boolean>;
  sendBookingCancellation(user: { name: string; email: string }, booking: Booking): Promise<boolean>;
  sendHalfSoldAlert(event: EventItem): Promise<boolean>;
}

export class SmtpEmailNotificationService implements EmailNotificationService {
  private readonly transporter?: Transporter;
  private readonly from?: string;
  private readonly adminEmail?: string;

  constructor(environment: NodeJS.ProcessEnv = process.env) {
    const host = environment.SMTP_HOST?.trim();
    const user = environment.SMTP_USER?.trim();
    const password = environment.SMTP_PASS;
    const port = Number(environment.SMTP_PORT || 587);
    const secure = environment.SMTP_SECURE?.toLowerCase() === 'true'
      || (environment.SMTP_SECURE === undefined && port === 465);
    this.from = environment.MAIL_FROM?.trim() || user;
    this.adminEmail = environment.ADMIN_EMAIL?.trim();

    if (host && user && password && this.from && Number.isInteger(port) && port > 0) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass: password },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      });
    }
  }

  sendRegistrationNotification(user: { name: string; email: string }): Promise<boolean> {
    return this.send(
      user.email,
      'Welcome to Gather! Your account is ready',
      `Hi ${user.name},\n\nWelcome to Gather! We're happy you're here. Your account is ready, so you can explore upcoming events and book tickets whenever you find something you love.\n\nWe hope you have a great time with us!\n\nThe Gather team`,
      `<p>Hi ${escapeHtml(user.name)},</p><p>Welcome to Gather! We're happy you're here. Your account is ready, so you can explore upcoming events and book tickets whenever you find something you love.</p><p>We hope you have a great time with us!</p><p>The Gather team</p>`,
    );
  }

  sendBookingConfirmation(user: { name: string; email: string }, booking: Booking): Promise<boolean> {
    const eventDate = new Date(booking.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const amount = formatMoney(booking.totalPrice);
    return this.send(
      user.email,
      `Tickets confirmed: ${booking.eventName}`,
      `Hi ${user.name},\n\nYour booking is confirmed.\nEvent: ${booking.eventName}\nDate: ${eventDate}\nTickets: ${booking.tickets}\nTotal: ${amount}\nBooking ID: ${booking.id}\n\nSee you there,\nGather`,
      `<p>Hi ${escapeHtml(user.name)},</p><p>Your booking is confirmed.</p><ul><li>Event: ${escapeHtml(booking.eventName)}</li><li>Date: ${escapeHtml(eventDate)}</li><li>Tickets: ${booking.tickets}</li><li>Total: ${escapeHtml(amount)}</li><li>Booking ID: ${escapeHtml(booking.id)}</li></ul><p>See you there,<br>Gather</p>`,
    );
  }

  sendBookingCancellation(user: { name: string; email: string }, booking: Booking): Promise<boolean> {
    const eventDate = new Date(booking.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    return this.send(
      user.email,
      `Booking cancelled: ${booking.eventName}`,
      `Hi ${user.name},\n\nYour booking was cancelled. ${booking.tickets} seat(s) were released.\nEvent: ${booking.eventName}\nDate: ${eventDate}\nBooking ID: ${booking.id}\n\nGather`,
      `<p>Hi ${escapeHtml(user.name)},</p><p>Your booking was cancelled. ${booking.tickets} seat(s) were released.</p><ul><li>Event: ${escapeHtml(booking.eventName)}</li><li>Date: ${escapeHtml(eventDate)}</li><li>Booking ID: ${escapeHtml(booking.id)}</li></ul><p>Gather</p>`,
    );
  }

  sendHalfSoldAlert(event: EventItem): Promise<boolean> {
    if (!this.adminEmail) return Promise.resolve(false);
    const soldPercent = event.totalSeats > 0 ? Math.floor((event.ticketsSold / event.totalSeats) * 100) : 0;
    return this.send(
      this.adminEmail,
      `Half of ${event.name} tickets are sold`,
      `${event.name} (${event.eventCode}) has sold ${event.ticketsSold} of ${event.totalSeats} tickets (${soldPercent}%). ${event.seatsAvailable} seats remain.`,
      `<p><strong>${escapeHtml(event.name)}</strong> (${escapeHtml(event.eventCode)}) has sold ${event.ticketsSold} of ${event.totalSeats} tickets (${soldPercent}%).</p><p>${event.seatsAvailable} seats remain.</p>`,
    );
  }

  private async send(to: string, subject: string, text: string, html: string): Promise<boolean> {
    if (!this.transporter || !this.from) return false;
    try {
      await this.transporter.sendMail({ from: this.from, to, subject, text, html });
      return true;
    } catch {
      console.error('Email notification could not be sent. Check SMTP settings.');
      return false;
    }
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!);
}

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
}
