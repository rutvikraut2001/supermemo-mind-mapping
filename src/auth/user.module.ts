// src/auth/user.module.ts
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  imports: [PrismaModule, RedisModule],
  controllers: [UserController],
  providers: [UserService, JwtAuthGuard],
  exports: [UserService, JwtAuthGuard], // Export for use in other modules
})
export class UserModule {}