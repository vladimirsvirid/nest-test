import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    return await this.usersRepo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return await this.usersRepo.findOne({ where: { email } });
  }

  async createUser(params: {
    email: string;
    passwordHash: string;
  }): Promise<UserEntity> {
    const created = this.usersRepo.create(params);
    return await this.usersRepo.save(created);
  }
}
