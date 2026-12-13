export type Role = "USER" | "ADMIN";

export interface JwtResponse {
    id: string;
    token: string;
    email: string;
    name: string;
    program: string;
    year: number;
    role: Role;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
    program: string;
    year: number;
}