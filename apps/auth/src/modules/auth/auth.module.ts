import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { RedisModule } from '../redis/redis.module';
import { AuthGrpcController } from './auth.grpc.controller';
import { AuthHttpController } from './auth.http.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [UsersModule, RedisModule],
  controllers: [AuthHttpController, AuthGrpcController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
