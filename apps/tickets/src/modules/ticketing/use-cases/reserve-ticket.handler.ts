import { ConflictException, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { KafkaProducerService } from '../../kafka/kafka.producer.service';
import { TicketCacheService } from '../ticket-cache.service';
import { EventEntity } from '../entities/event.entity';
import { TicketEntity, TicketStatusEnum } from '../entities/ticket.entity';
import { ReserveTicketCommand } from './reserve-ticket.command';

function isPgErrorWithCode(e: unknown): e is { code: string } {
  return (
    typeof e === 'object' &&
    e !== null &&
    'code' in e &&
    typeof (e as { code?: unknown }).code === 'string'
  );
}

@CommandHandler(ReserveTicketCommand)
export class ReserveTicketHandler implements ICommandHandler<
  ReserveTicketCommand,
  TicketEntity
> {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly kafkaProducer: KafkaProducerService,
    private readonly cache: TicketCacheService
  ) {}

  async execute(command: ReserveTicketCommand): Promise<TicketEntity> {
    const { eventId, seat, userId } = command.params;

    let ticket: TicketEntity;
    try {
      ticket = await this.dataSource.transaction(async (manager) => {
        const event = await manager.findOne(EventEntity, {
          where: { id: eventId },
        });
        if (!event) throw new NotFoundException('Event not found');

        const existing = await manager.findOne(TicketEntity, {
          where: { eventId, seat },
          lock: { mode: 'pessimistic_write' },
        });

        if (!existing) {
          const created = manager.create(TicketEntity, {
            eventId,
            seat,
            status: TicketStatusEnum.RESERVED,
            userId,
          });
          return await manager.save(created);
        }

        if (existing.status === TicketStatusEnum.RESERVED) {
          throw new ConflictException('Seat already reserved');
        }

        existing.status = TicketStatusEnum.RESERVED;
        existing.userId = userId;
        return await manager.save(existing);
      });
    } catch (e: unknown) {
      if (isPgErrorWithCode(e) && e.code === '23505') {
        throw new ConflictException('Seat already reserved');
      }
      throw e;
    }

    await this.cache.invalidate(eventId);

    await this.kafkaProducer.publishTicketReserved({
      ticketId: ticket.id,
      eventId,
      seat,
      userId,
      reservedAt: new Date().toISOString(),
    });

    return ticket;
  }
}
