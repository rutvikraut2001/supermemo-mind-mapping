// src/auth/user.service.ts (Updated)
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from 'src/redis/redis.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    // Step 1: Check if email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered. Please login.');
    }

    // Step 2: Hash password
    const hashed = await bcrypt.hash(registerDto.password, 12); // Increased rounds for better security

    // Step 3: Save user in Postgres
    const user = await this.prisma.user.create({
      data: {
        name: registerDto.name,
        email: registerDto.email,
        password: hashed,
      },
    });

    return {
      message: 'User registered successfully',
      userId: user.id,
    };
  }

  async login(email: string, password: string): Promise<AuthResponseDto> {
    // Step 1: Check if user already has a token in Redis
    const cachedToken = await this.redisService.get(`user:${email}:token`);
    if (cachedToken) {
      // Verify if the cached token is still valid
      try {
        jwt.verify(cachedToken, process.env.JWT_SECRET as string);
        console.log('Valid token found in Redis cache');
        return {
          message: 'Login successful (from Redis cache)',
          token: cachedToken,
        };
      } catch (error) {
        // Token expired or invalid, remove from cache
        await this.redisService.del(`user:${email}:token`);
      }
    }

    // Step 2: Fetch user from Postgres
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Step 3: Generate JWT token
    const token = jwt.sign(
      { email, id: user.id },
      process.env.JWT_SECRET as string,
      { expiresIn: '1h' },
    );

    // Step 4: Store token in Redis with TTL = 1 hour (3600 seconds)
    await this.redisService.set(`user:${email}:token`, token, 3600);

    return {
      message: 'Login successful',
      token,
    };
  }


  async getProfile(): Promise<ProfileResponseDto> {
    // Step 1: Check Redis cache first
    const cacheKey = 'users:all';
    const cachedUsers = await this.redisService.get(cacheKey);

    if (cachedUsers) {
      console.log('All users data found in Redis cache');
      return {
        message: 'Get all records successfully (from Redis cache)',
        users: cachedUsers,
        fromCache: true,
        success: true,
      };
    }

    // Step 2: If not in cache, fetch from database
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    if (users.length === 0) {
      return {
        message: 'No users found',
        success: false,
      };
    }

    // Step 3: Store in Redis with TTL (5 minutes)
    await this.redisService.set(cacheKey, users, 300);

    return {
      message: 'Get all records successfully (from database)',
      users,
      fromCache: false,
      success: true,
    };
  }

  async getProfileById(id: number): Promise<ProfileResponseDto> {
    try {
      // Step 1: Check Redis cache first
      const cacheKey = `user:${id}:profile`;
      const cachedUser = await this.redisService.get(cacheKey);

      if (cachedUser) {
        console.log(`User ${id} profile found in Redis cache`);
        return {
          message: 'User profile retrieved successfully (from Redis cache)',
          success: true,
          user: cachedUser,
          fromCache: true,
        };
      }

      // Step 2: If not in cache, fetch from database
      const user = await this.prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
        },
      });

      if (!user) {
        return {
          message: 'User not found',
          success: false,
        };
      }

      // Step 3: Store in Redis with TTL (10 minutes)
      await this.redisService.set(cacheKey, user, 600);

      return {
        message: 'User profile retrieved successfully (from database)',
        success: true,
        user,
        fromCache: false,
      };
    } catch (error) {
      return {
        message: 'Error retrieving user profile',
        success: false,
        error: error.message,
      };
    }
  }
}
