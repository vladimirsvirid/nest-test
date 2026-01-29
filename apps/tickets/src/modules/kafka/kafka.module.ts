import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { KafkaProducerService } from './kafka.producer.service';
import { KAFKA_CLIENT } from './kafka.constants';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: KAFKA_CLIENT,
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
            retry: {
              retries: 0, // We handle retries manually
            },
            connectionTimeout: 5000, // Fast timeout
            requestTimeout: 30000,
          },
          consumer: {
            groupId: process.env.TICKETS_KAFKA_GROUP_ID ?? 'tickets-producer',
          },
        },
      },
    ]),
  ],
  providers: [KafkaProducerService],
  exports: [KafkaProducerService],
})
export class KafkaModule {}
