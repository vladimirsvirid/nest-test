import {
  Inject,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AUTH_GRPC_CLIENT } from './auth-grpc.constants';

type ValidateUserRequest = { token: string };
type ValidateUserResponse = { valid: boolean; userId?: string; email?: string };

interface AuthServiceClient {
  ValidateUser(
    req: ValidateUserRequest
  ): import('rxjs').Observable<ValidateUserResponse>;
}

@Injectable()
export class AuthGrpcService implements OnModuleInit {
  private authService!: AuthServiceClient;

  constructor(@Inject(AUTH_GRPC_CLIENT) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthServiceClient>('AuthService');
  }

  async validateTokenOrThrow(
    token: string
  ): Promise<{ userId: string; email: string }> {
    const res = await firstValueFrom(this.authService.ValidateUser({ token }));
    if (!res.valid || !res.userId || !res.email)
      throw new UnauthorizedException('Invalid token');
    return { userId: res.userId, email: res.email };
  }
}
