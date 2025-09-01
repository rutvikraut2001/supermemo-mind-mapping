import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';
import { RedisService } from 'src/redis/redis.service';
export declare class JwtAuthGuard implements CanActivate {
    private redisService;
    constructor(redisService: RedisService);
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean>;
    private validateRequest;
    private extractTokenFromHeader;
}
