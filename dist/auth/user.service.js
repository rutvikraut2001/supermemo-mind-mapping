"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const jwt = __importStar(require("jsonwebtoken"));
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let UserService = class UserService {
    prisma;
    redisService;
    constructor(prisma, redisService) {
        this.prisma = prisma;
        this.redisService = redisService;
    }
    async register(registerDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: registerDto.email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email already registered. Please login.');
        }
        const hashed = await bcrypt.hash(registerDto.password, 12);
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
    async login(email, password) {
        const cachedToken = await this.redisService.get(`user:${email}:token`);
        if (cachedToken) {
            try {
                jwt.verify(cachedToken, process.env.JWT_SECRET);
                console.log('Valid token found in Redis cache');
                return {
                    message: 'Login successful (from Redis cache)',
                    token: cachedToken,
                };
            }
            catch (error) {
                await this.redisService.del(`user:${email}:token`);
            }
        }
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const token = jwt.sign({ email, id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        await this.redisService.set(`user:${email}:token`, token, 3600);
        return {
            message: 'Login successful',
            token,
        };
    }
    async getProfile() {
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
        await this.redisService.set(cacheKey, users, 300);
        return {
            message: 'Get all records successfully (from database)',
            users,
            fromCache: false,
            success: true,
        };
    }
    async getProfileById(id) {
        try {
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
            await this.redisService.set(cacheKey, user, 600);
            return {
                message: 'User profile retrieved successfully (from database)',
                success: true,
                user,
                fromCache: false,
            };
        }
        catch (error) {
            return {
                message: 'Error retrieving user profile',
                success: false,
                error: error.message,
            };
        }
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], UserService);
//# sourceMappingURL=user.service.js.map