import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { EventEntity } from './entities/event.entity';
import { TicketEntity } from './entities/ticket.entity';
import { TicketingResolver } from './ticketing.resolver';
import { ReserveTicketHandler } from './use-cases/reserve-ticket.handler';
import { TicketCacheService } from './ticket-cache.service';
import { KafkaModule } from '../kafka/kafka.module';
import { AuthGrpcModule } from '../auth-grpc/auth-grpc.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([EventEntity, TicketEntity]),
    CqrsModule,
    RedisModule,
    KafkaModule,
    AuthGrpcModule,
  ],
  providers: [TicketCacheService, TicketingResolver, ReserveTicketHandler],
})
export class TicketingModule {}
