import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { UserEntity } from '../modules/users/user.entity';

function asNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function typeOrmOptionsFromEnv(): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: process.env.AUTH_DB_HOST ?? 'localhost',
    port: asNumber(process.env.AUTH_DB_PORT, 5432),
    username: process.env.AUTH_DB_USER ?? 'postgres',
    password: process.env.AUTH_DB_PASSWORD ?? 'postgres',
    database: process.env.AUTH_DB_NAME ?? 'auth',
    entities: [UserEntity],
    synchronize: false,
    logging: process.env.TYPEORM_LOGGING === 'true',
  };
}
