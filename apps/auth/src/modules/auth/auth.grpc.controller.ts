import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { AuthService } from './auth.service';

type ValidateUserRequest = { token: string };
type ValidateUserResponse = { valid: boolean; userId?: string; email?: string };

type GetUserByIdRequest = { userId: string };
type GetUserByIdResponse = { userId: string; email: string };

@Controller()
export class AuthGrpcController {
  constructor(private readonly authService: AuthService) {}

  @GrpcMethod('AuthService', 'ValidateUser')
  async validateUser(req: ValidateUserRequest): Promise<ValidateUserResponse> {
    return await this.authService.validateUserByToken(req.token);
  }

  @GrpcMethod('AuthService', 'GetUserById')
  async getUserById(req: GetUserByIdRequest): Promise<GetUserByIdResponse> {
    const user = await this.authService.getUserById(req.userId);
    if (!user) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'User not found',
      });
    }
    return user;
  }
}
