// src/auth/user.controller.ts
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { UserService } from 'src/auth/user.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';
import { RequestUser } from 'src/auth/interfaces/user.interface';

@Controller('auth')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    try {
      return await this.userService.register(registerDto);
    } catch (error) {
      throw new HttpException(
        'Registration failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    try {
      return await this.userService.login(loginDto.email, loginDto.password);
    } catch (error) {
      throw new HttpException('Login failed', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('users')
  @UseGuards(JwtAuthGuard)
  async getAllUsers(): Promise<ProfileResponseDto> {
    try {
      return await this.userService.getProfile();
    } catch (error) {
      throw new HttpException(
        'Failed to fetch users',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('users/:id')
  @UseGuards(JwtAuthGuard)
  async getProfileById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ProfileResponseDto> {
    try {
      return await this.userService.getProfileById(id);
    } catch (error) {
      throw new HttpException(
        'Failed to fetch user profile',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
