import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { authService } from '../services/authService';
import type { CurrentUser, LoginRequest, RegisterRequest } from '../types/auth';

// Saved in the browser. Logins from before a field was added won't have it until refreshUser runs.
type User = Omit<CurrentUser, 'role' | 'emailVerified'> & Partial<Pick<CurrentUser, 'role' | 'emailVerified'>>;

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    register: (credentials: RegisterRequest) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Listed field by field so the token isn't saved twice
    const saveUser = ({ id, email, name, program, year, role, emailVerified }: CurrentUser) => {
        const userData: User = { id, email, name, program, year, role, emailVerified };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    // Picks up changes made elsewhere, such as verifying an email or becoming an admin
    const refreshUser = async () => {
        const currentToken = authService.getToken();
        if (!currentToken) return;
        try {
            const response = await authService.getCurrentUser();
            if (authService.getToken() === currentToken) saveUser(response.data);
        } catch (err) {
            // The login expired or was ended by a password reset
            const rejected = isAxiosError(err) && err.response?.status === 403;
            if (rejected && authService.getToken() === currentToken) logout();
        }
    };

    // Check for existing token on mount
    useEffect(() => {
        const initAuth = async () => {
            const existingToken = authService.getToken();
            const storedUser = localStorage.getItem('user');
            
            if (existingToken && storedUser) {
                setToken(existingToken);
                setUser(JSON.parse(storedUser));
                refreshUser();
            }
            setIsLoading(false);
        };

        initAuth();

        // Listen for auth expiration events
        const handleAuthExpired = () => {
            setToken(null);
            setUser(null);
        };

        window.addEventListener('auth-expired', handleAuthExpired);
        return () => window.removeEventListener('auth-expired', handleAuthExpired);
    }, []);

    const login = async (credentials: LoginRequest) => {
        const response = await authService.login(credentials);
        setToken(response.data.token);
        saveUser(response.data);
    };

    const register = async (credentials: RegisterRequest) => {
        const response = await authService.register(credentials);
        setToken(response.data.token);
        saveUser(response.data);
    };

    const logout = () => {
        authService.logout();
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    const value = {
        user,
        token,
        isLoading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}