import { ConflictException, Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../database/prisma.service.js';

export type UserRole = 'user' | 'admin' | 'superadmin';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.orm.User.first({ email: email.trim().toLowerCase() });
  }

  findById(id: string) {
    return this.prisma.orm.User.first({ id });
  }

  hashPassword(password: string) {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  verifyPassword(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  }

  async create(input: { email: string; password: string; role: UserRole }) {
    const email = input.email.trim().toLowerCase();

    if (await this.findByEmail(email)) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await this.hashPassword(input.password);
    return this.prisma.orm.User.create({
      email,
      passwordHash,
      role: input.role,
    });
  }

  async touchLastLogin(id: string) {
    await this.prisma.orm.User.where({ id }).update({
      lastLoginAt: new Date(),
    });
  }
}