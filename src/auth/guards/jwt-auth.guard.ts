
// src/auth/guards/jwt-auth.guard.ts
import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  import * as jwt from 'jsonwebtoken';
  import { Request } from 'express';
  import { RedisService } from 'src/redis/redis.service';
  
  // Extend the Request interface to include user property
  interface AuthenticatedRequest extends Request {
    user?: {
      id: number;
      email: string;
    };
  }
  
  @Injectable()
  export class JwtAuthGuard implements CanActivate {
    constructor(private redisService: RedisService) {}
  
    canActivate(
      context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
      return this.validateRequest(context);
    }
  
    private async validateRequest(context: ExecutionContext): Promise<boolean> {
      const request: AuthenticatedRequest = context.switchToHttp().getRequest();
      const token = this.extractTokenFromHeader(request);
  
      if (!token) {
        throw new UnauthorizedException('No token provided');
      }
  
      try {
        // Verify JWT token
        const payload = jwt.verify(token, process.env.JWT_SECRET as string) as any;
        
        // Check if token exists in Redis cache
        const cachedToken = await this.redisService.get(`user:${payload.email}:token`);
        
        if (!cachedToken || cachedToken !== token) {
          throw new UnauthorizedException('Invalid or expired token');
        }
  
        // Attach user information to request
        request.user = {
          id: payload.id,
          email: payload.email,
        };
  
        return true;
      } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
          throw new UnauthorizedException('Token has expired');
        } else if (error instanceof jwt.JsonWebTokenError) {
          throw new UnauthorizedException('Invalid token');
        } else {
          throw new UnauthorizedException('Authentication failed');
        }
      }
    }
  
    private extractTokenFromHeader(request: Request): string | undefined {
      const [type, token] = request.headers.authorization?.split(' ') ?? [];
      return type === 'Bearer' ? token : undefined;
    }
  }