import { Inject, Injectable } from '@nestjs/common';
import type Redis from 'ioredis';
import { AuthGrpcService } from '../auth-grpc/auth-grpc.service';
import { REDIS_CLIENT } from '../redis/redis.constants';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly authGrpc: AuthGrpcService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  private key(userId: string) {
    return `notifications:user-email:${userId}`;
  }

  async resolveUserEmail(userId: string): Promise<string> {
    const cached = await this.redis.get(this.key(userId));
    if (cached) return cached;

    const email = await this.authGrpc.getUserEmailById(userId);
    const ttlSeconds = Number(
      process.env.NOTIFICATIONS_EMAIL_CACHE_TTL_SECONDS ?? 3600
    );
    await this.redis.set(this.key(userId), email, 'EX', ttlSeconds);
    return email;
  }
}
