import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { KAFKA_CLIENT } from './kafka.constants';

const TICKET_RESERVED_TOPIC = 'ticket.reserved';

type TicketReservedEvent = {
  ticketId: string;
  eventId: string;
  seat: number;
  userId: string;
  reservedAt: string;
};

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerService.name);
  private connected = false;

  constructor(@Inject(KAFKA_CLIENT) private readonly kafka: ClientKafka) {}

  onModuleInit() {
    // Don't connect on startup - connect lazily on first publish
    this.logger.log('Kafka will connect on first publish attempt');
  }

  async onModuleDestroy() {
    if (this.connected) {
      await this.kafka.close();
    }
  }

  private async tryConnect(): Promise<void> {
    if (this.connected) return;

    try {
      await Promise.race([
        this.kafka.connect(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Connection timeout')), 5000)
        ),
      ]);
      this.connected = true;
      this.logger.log('Kafka connected successfully');
    } catch {
      this.logger.warn(
        'Kafka connection failed (will retry on next publish). Make sure Kafka is running: docker compose up -d'
      );
      this.connected = false;
    }
  }

  async publishTicketReserved(event: TicketReservedEvent): Promise<void> {
    if (!this.connected) {
      await this.tryConnect();
      if (!this.connected) {
        this.logger.warn('Skipping Kafka publish - Kafka is unavailable');
        return;
      }
    }

    try {
      await firstValueFrom(this.kafka.emit(TICKET_RESERVED_TOPIC, event));
    } catch (error) {
      this.logger.error('Failed to publish to Kafka', error);
      this.connected = false; // Mark as disconnected to retry on next publish
    }
  }
}
