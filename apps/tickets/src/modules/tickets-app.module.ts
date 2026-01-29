import { Module } from '@nestjs/common';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import type { Request } from 'express';
import { join } from 'path';
import { RedisModule } from './redis/redis.module';
import { TicketingModule } from './ticketing/ticketing.module';
import { typeOrmOptionsFromEnv } from '../shared/typeorm.options';
import { KafkaModule } from './kafka/kafka.module';
import { AuthGrpcModule } from './auth-grpc/auth-grpc.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: typeOrmOptionsFromEnv,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'dist/schema.gql'),
      sortSchema: true,
      playground: false,
      context: ({ req }: { req: Request }) => ({ req }),
    }),
    CqrsModule,
    RedisModule,
    KafkaModule,
    AuthGrpcModule,
    TicketingModule,
  ],
})
export class TicketsAppModule {}
