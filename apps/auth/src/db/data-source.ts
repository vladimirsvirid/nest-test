import 'reflect-metadata';
import { config } from 'dotenv';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { UserEntity } from '../modules/users/user.entity';

config();

function asNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export const authDataSource = new DataSource({
  type: 'postgres',
  host: process.env.AUTH_DB_HOST ?? 'localhost',
  port: asNumber(process.env.AUTH_DB_PORT, 5432),
  username: process.env.AUTH_DB_USER ?? 'postgres',
  password: process.env.AUTH_DB_PASSWORD ?? 'postgres',
  database: process.env.AUTH_DB_NAME ?? 'auth',
  entities: [UserEntity],
  migrations: [join(__dirname, 'migrations/*{.ts,.js}')],
  migrationsTableName: 'migrations_auth',
});
