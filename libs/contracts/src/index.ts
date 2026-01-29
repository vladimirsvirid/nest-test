export const KAFKA_TOPICS = {
  ticketReserved: 'ticket.reserved',
} as const;

export type TicketStatus = 'AVAILABLE' | 'RESERVED';

export interface TicketReservedEvent {
  ticketId: string;
  eventId: string;
  seat: number;
  userId: string;
  reservedAt: string;
}
