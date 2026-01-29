import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from './redis/redis.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuthGrpcModule } from './auth-grpc/auth-grpc.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    RedisModule,
    AuthGrpcModule,
    NotificationsModule,
  ],
})
export class NotificationsAppModule {}
