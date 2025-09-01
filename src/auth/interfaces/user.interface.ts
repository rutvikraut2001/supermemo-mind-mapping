// src/auth/interfaces/user.interface.ts
export interface JwtPayload {
    id: number;
    email: string;
  }
  
  export interface RequestUser {
    id: number;
    email: string;
  }