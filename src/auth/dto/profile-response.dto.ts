import { UserResponseDto } from "src/auth/dto/user-response.dto";

// src/auth/dto/profile-response.dto.ts
export class ProfileResponseDto {
    message: string;
    success?: boolean;
    user?: UserResponseDto;
    users?: UserResponseDto[];
    fromCache?: boolean;
    error?: string;
  }