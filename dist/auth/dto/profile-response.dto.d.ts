import { UserResponseDto } from "src/auth/dto/user-response.dto";
export declare class ProfileResponseDto {
    message: string;
    success?: boolean;
    user?: UserResponseDto;
    users?: UserResponseDto[];
    fromCache?: boolean;
    error?: string;
}
