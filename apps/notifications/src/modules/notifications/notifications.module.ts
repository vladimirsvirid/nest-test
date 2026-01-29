import { Module } from '@nestjs/common';
import { NotificationsConsumer } from './notifications.consumer';
import { NotificationsService } from './notifications.service';
import { RedisModule } from '../redis/redis.module';
import { AuthGrpcModule } from '../auth-grpc/auth-grpc.module';

@Module({
  imports: [RedisModule, AuthGrpcModule],
  controllers: [NotificationsConsumer],
  providers: [NotificationsService],
})
export class NotificationsModule {}
