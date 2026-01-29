import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../modules/auth/auth.module';
import { UsersModule } from '../modules/users/users.module';
import { RedisModule } from '../modules/redis/redis.module';
import { typeOrmOptionsFromEnv } from '../shared/typeorm.options';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: typeOrmOptionsFromEnv,
    }),
    RedisModule,
    UsersModule,
    AuthModule,
  ],
})
export class AuthAppModule {}
