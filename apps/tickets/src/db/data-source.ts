import 'reflect-metadata';
import { config } from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { EventEntity } from '../modules/ticketing/entities/event.entity';
import { TicketEntity } from '../modules/ticketing/entities/ticket.entity';

config();

function asNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export const ticketsDataSource = new DataSource({
  type: 'postgres',
  host: process.env.TICKETS_DB_HOST ?? 'localhost',
  port: asNumber(process.env.TICKETS_DB_PORT, 5432),
  username: process.env.TICKETS_DB_USER ?? 'postgres',
  password: process.env.TICKETS_DB_PASSWORD ?? 'postgres',
  database: process.env.TICKETS_DB_NAME ?? 'tickets',
  entities: [EventEntity, TicketEntity],
  migrations: [join(__dirname, 'migrations/*{.ts,.js}')],
  migrationsTableName: 'migrations_tickets',
});
