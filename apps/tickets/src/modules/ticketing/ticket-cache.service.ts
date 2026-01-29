import { Inject, Injectable } from '@nestjs/common';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { TicketEntity } from './entities/ticket.entity';

@Injectable()
export class TicketCacheService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private key(eventId: string) {
    return `tickets:event:${eventId}`;
  }

  async getTickets(eventId: string): Promise<TicketEntity[] | null> {
    const raw = await this.redis.get(this.key(eventId));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as TicketEntity[];
    } catch {
      return null;
    }
  }

  async setTickets(eventId: string, tickets: TicketEntity[]): Promise<void> {
    const ttlSeconds = Number(process.env.TICKETS_CACHE_TTL_SECONDS ?? 10);
    await this.redis.set(
      this.key(eventId),
      JSON.stringify(tickets),
      'EX',
      ttlSeconds
    );
  }

  async invalidate(eventId: string): Promise<void> {
    await this.redis.del(this.key(eventId));
  }
}
