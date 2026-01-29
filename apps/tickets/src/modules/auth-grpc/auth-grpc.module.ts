import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AUTH_GRPC_CLIENT } from './auth-grpc.constants';
import { AuthGrpcService } from './auth-grpc.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: AUTH_GRPC_CLIENT,
        transport: Transport.GRPC,
        options: {
          package: 'auth',
          protoPath: join(process.cwd(), 'libs/contracts/grpc/auth.proto'),
          url: process.env.AUTH_GRPC_URL ?? 'localhost:50051',
        },
      },
    ]),
  ],
  providers: [AuthGrpcService],
  exports: [AuthGrpcService],
})
export class AuthGrpcModule {}
