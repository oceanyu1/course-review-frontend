import api from "./api";
import type { CurrentUser, LoginRequest, RegisterRequest, JwtResponse } from "../types/auth";
const TOKEN_KEY = 'token';

export const authService = {
    login: async (credentials: LoginRequest) => {
        const response = await api.post<JwtResponse>('/auth/login', credentials);
        if (response.data.token) {
            localStorage.setItem(TOKEN_KEY, response.data.token);
        }
        return response;
    },

    register: async (credentials: RegisterRequest) => {
        const response = await api.post<JwtResponse>('/auth/register', credentials);
        if (response.data.token) {
            localStorage.setItem(TOKEN_KEY, response.data.token);
        }   
        return response;
    },

    logout: () => {
        localStorage.removeItem(TOKEN_KEY);
    },

    getToken: (): string | null => {
        return localStorage.getItem(TOKEN_KEY);
    },

    isLoggedIn: (): boolean => {
        return !!localStorage.getItem(TOKEN_KEY);
    },

    getCurrentUser: () => {
        return api.get<CurrentUser>('/auth/me');
    },

    verifyEmail: (token: string) => {
        return api.post<void>('/auth/verify-email', { token });
    },

    resendVerification: () => {
        return api.post<void>('/auth/resend-verification');
    },

    forgotPassword: (email: string, captchaToken: string) => {
        return api.post<void>('/auth/forgot-password', { email, captchaToken });
    },

    resetPassword: (token: string, password: string) => {
        return api.post<void>('/auth/reset-password', { token, password });
    },

    deleteUser: async () => {
        await api.delete<void>('/auth/delete')
    } 
};