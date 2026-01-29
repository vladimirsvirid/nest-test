import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { CommandBus } from '@nestjs/cqrs';
import { Repository } from 'typeorm';
import { Ticket } from './graphql/models/ticket.model';
import { Event } from './graphql/models/event.model';
import { TicketEntity } from './entities/ticket.entity';
import { EventEntity } from './entities/event.entity';
import { TicketCacheService } from './ticket-cache.service';
import { ReserveTicketCommand } from './use-cases/reserve-ticket.command';
import { AuthGrpcService } from '../auth-grpc/auth-grpc.service';

type GqlContext = {
  req: { headers?: Record<string, string | string[] | undefined> };
};

function extractBearerToken(ctx: GqlContext): string | null {
  const h = ctx.req.headers?.authorization;
  const header = Array.isArray(h) ? h[0] : h;
  if (!header) return null;
  const m = header.match(/^Bearer\s+(.+)$/i);
  return m?.[1] ?? null;
}

@Resolver()
export class TicketingResolver {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly authGrpc: AuthGrpcService,
    private readonly cache: TicketCacheService,
    @InjectRepository(TicketEntity)
    private readonly ticketsRepo: Repository<TicketEntity>,
    @InjectRepository(EventEntity)
    private readonly eventsRepo: Repository<EventEntity>
  ) {}

  @Query(() => [Ticket])
  async tickets(@Args('eventId') eventId: string): Promise<Ticket[]> {
    const cached = await this.cache.getTickets(eventId);
    if (cached) {
      return cached.map((t) => ({
        id: t.id,
        eventId: t.eventId,
        seat: t.seat,
        status: t.status,
        userId: t.userId,
      }));
    }

    const items = await this.ticketsRepo.find({
      where: { eventId },
      order: { seat: 'ASC' },
    });

    await this.cache.setTickets(eventId, items);
    return items.map((t) => ({
      id: t.id,
      eventId: t.eventId,
      seat: t.seat,
      status: t.status,
      userId: t.userId,
    }));
  }

  @Mutation(() => Ticket)
  async reserveTicket(
    @Args('eventId') eventId: string,
    @Args('seat', { type: () => Int }) seat: number,
    @Context() ctx: GqlContext
  ): Promise<Ticket> {
    const token = extractBearerToken(ctx);
    const { userId } = await this.authGrpc.validateTokenOrThrow(token ?? '');

    const reserved = await this.commandBus.execute<
      ReserveTicketCommand,
      TicketEntity
    >(
      new ReserveTicketCommand({
        eventId,
        seat,
        userId,
      })
    );

    return {
      id: reserved.id,
      eventId: reserved.eventId,
      seat: reserved.seat,
      status: reserved.status,
      userId: reserved.userId,
    };
  }

  // Helpers for demo/testing (not required by assignment, but makes it easy to create events).
  @Query(() => [Event])
  async events(): Promise<Event[]> {
    const items = await this.eventsRepo.find({ order: { date: 'ASC' } });
    return items.map((e) => ({
      id: e.id,
      name: e.name,
      date: e.date.toISOString(),
    }));
  }

  @Mutation(() => Event)
  async createEvent(
    @Args('name') name: string,
    @Args('date') date: string
  ): Promise<Event> {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) {
      throw new Error('Invalid date (expected ISO string)');
    }

    const created = this.eventsRepo.create({ name, date: d });
    const saved = await this.eventsRepo.save(created);
    return { id: saved.id, name: saved.name, date: saved.date.toISOString() };
  }
}
