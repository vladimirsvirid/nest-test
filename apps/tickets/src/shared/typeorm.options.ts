import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { EventEntity } from '../modules/ticketing/entities/event.entity';
import { TicketEntity } from '../modules/ticketing/entities/ticket.entity';

function asNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function typeOrmOptionsFromEnv(): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: process.env.TICKETS_DB_HOST ?? 'localhost',
    port: asNumber(process.env.TICKETS_DB_PORT, 5432),
    username: process.env.TICKETS_DB_USER ?? 'postgres',
    password: process.env.TICKETS_DB_PASSWORD ?? 'postgres',
    database: process.env.TICKETS_DB_NAME ?? 'tickets',
    entities: [EventEntity, TicketEntity],
    synchronize: false,
    logging: process.env.TYPEORM_LOGGING === 'true',
  };
}
