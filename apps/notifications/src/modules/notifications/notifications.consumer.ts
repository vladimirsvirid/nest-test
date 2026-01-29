import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';

const TICKET_RESERVED_TOPIC = 'ticket.reserved';

type TicketReservedEvent = {
  ticketId: string;
  eventId: string;
  seat: number;
  userId: string;
  reservedAt: string;
};

function hasKafkaValue<T>(message: unknown): message is { value: T } {
  return typeof message === 'object' && message !== null && 'value' in message;
}

function isTicketReservedEvent(value: unknown): value is TicketReservedEvent {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.ticketId === 'string' &&
    typeof v.eventId === 'string' &&
    typeof v.userId === 'string' &&
    typeof v.reservedAt === 'string' &&
    typeof v.seat === 'number'
  );
}

function extractTicketReservedEvent(message: unknown): TicketReservedEvent {
  if (hasKafkaValue<unknown>(message) && isTicketReservedEvent(message.value)) {
    return message.value;
  }
  if (isTicketReservedEvent(message)) return message;
  throw new Error('Invalid ticket.reserved payload');
}

@Controller()
export class NotificationsConsumer {
  private readonly logger = new Logger(NotificationsConsumer.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @MessagePattern(TICKET_RESERVED_TOPIC)
  async handleTicketReserved(@Payload() message: unknown) {
    const event = extractTicketReservedEvent(message);

    const email = await this.notificationsService.resolveUserEmail(
      event.userId
    );
    this.logger.log(
      `Email sent to user ${email} for ticket ${event.ticketId}.`
    );
  }
}
