import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { NotificationsAppModule } from './modules/notifications-app.module';

const logger = new Logger('NotificationsBootstrap');

async function bootstrap() {
  const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');
  const retries = Number(process.env.NOTIFICATIONS_KAFKA_RETRIES ?? 10);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotificationsAppModule,
    {
      transport: Transport.KAFKA,
      options: {
        client: {
          brokers,
          retry: {
            retries,
          },
          connectionTimeout: 5000,
          requestTimeout: 30000,
        },
        consumer: {
          groupId: process.env.NOTIFICATIONS_KAFKA_GROUP_ID ?? 'notifications',
          allowAutoTopicCreation: true,
        },
      },
    }
  );

  await app.listen();
  logger.log('Notifications service listening for Kafka messages');
}

void bootstrap();
