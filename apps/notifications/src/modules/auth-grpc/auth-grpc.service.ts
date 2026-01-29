import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AUTH_GRPC_CLIENT } from './auth-grpc.constants';

type GetUserByIdRequest = { userId: string };
type GetUserByIdResponse = { userId: string; email: string };

interface AuthServiceClient {
  GetUserById(
    req: GetUserByIdRequest
  ): import('rxjs').Observable<GetUserByIdResponse>;
}

@Injectable()
export class AuthGrpcService implements OnModuleInit {
  private authService!: AuthServiceClient;

  constructor(@Inject(AUTH_GRPC_CLIENT) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthServiceClient>('AuthService');
  }

  async getUserEmailById(userId: string): Promise<string> {
    const res = await firstValueFrom(this.authService.GetUserById({ userId }));
    return res.email;
  }
}
