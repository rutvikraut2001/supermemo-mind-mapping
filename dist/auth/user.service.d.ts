import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from 'src/redis/redis.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';
export declare class UserService {
    private prisma;
    private redisService;
    constructor(prisma: PrismaService, redisService: RedisService);
    register(registerDto: RegisterDto): Promise<AuthResponseDto>;
    login(email: string, password: string): Promise<AuthResponseDto>;
    getProfile(): Promise<ProfileResponseDto>;
    getProfileById(id: number): Promise<ProfileResponseDto>;
}
