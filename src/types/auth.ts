export type Role = "USER" | "ADMIN";

export interface CurrentUser {
    id: string;
    email: string;
    name: string;
    program: string;
    year: number;
    role: Role;
    emailVerified: boolean;
}

export interface JwtResponse extends CurrentUser {
    token: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    captchaToken: string;
    email: string;
    password: string;
    name: string;
    program: string;
    year: number;
}