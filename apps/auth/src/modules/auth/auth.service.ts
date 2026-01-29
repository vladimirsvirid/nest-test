import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import type Redis from 'ioredis';
import { Inject } from '@nestjs/common';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { UsersService } from '../users/users.service';

const SESSION_KEY_PREFIX = 'auth:sessions:';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  async register(params: { email: string; password: string }): Promise<{
    userId: string;
    email: string;
    createdAt: string;
  }> {
    const existing = await this.usersService.findByEmail(params.email);
    if (existing) throw new BadRequestException('Email already registered');

    const passwordHash = await bcrypt.hash(params.password, 10);
    const user = await this.usersService.createUser({
      email: params.email,
      passwordHash,
    });

    return {
      userId: user.id,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  }

  async login(params: {
    email: string;
    password: string;
  }): Promise<{ token: string }> {
    const user = await this.usersService.findByEmail(params.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(params.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const token = randomUUID();
    const ttlSeconds = Number(process.env.AUTH_SESSION_TTL_SECONDS ?? 3600);
    await this.redis.set(
      `${SESSION_KEY_PREFIX}${token}`,
      user.id,
      'EX',
      ttlSeconds
    );

    return { token };
  }

  async validateUserByToken(
    token: string
  ): Promise<{ valid: boolean; userId?: string; email?: string }> {
    if (!token) return { valid: false };
    const userId = await this.redis.get(`${SESSION_KEY_PREFIX}${token}`);
    if (!userId) return { valid: false };
    const user = await this.usersService.findById(userId);
    if (!user) return { valid: false };
    return { valid: true, userId: user.id, email: user.email };
  }

  async getUserById(
    userId: string
  ): Promise<{ userId: string; email: string } | null> {
    const user = await this.usersService.findById(userId);
    if (!user) return null;
    return { userId: user.id, email: user.email };
  }
}
