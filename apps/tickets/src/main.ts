import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { TicketsAppModule } from './modules/tickets-app.module';

async function bootstrap() {
  const app = await NestFactory.create(TicketsAppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.TICKETS_HTTP_PORT ?? 3002);
}

void bootstrap();
