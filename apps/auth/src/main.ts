import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AuthAppModule } from './modules/auth-app.module';

async function bootstrap() {
  const app = await NestFactory.create(AuthAppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(process.cwd(), 'libs/contracts/grpc/auth.proto'),
      url: process.env.AUTH_GRPC_URL ?? '0.0.0.0:50051',
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.AUTH_HTTP_PORT ?? 3001);
}

void bootstrap();
