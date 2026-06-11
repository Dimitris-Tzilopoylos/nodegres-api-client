import type { HttpClient } from '../http';
import type {
  AuthProvider,
  AuthResponse,
  AuthTokens,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types';

export class AuthResource {
  constructor(private readonly http: HttpClient) {}

  /** Login with email and password. Returns access + refresh tokens. */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.http.post<AuthResponse>('/auth/login', credentials);
  }

  /** Register a new user. */
  async register(data: RegisterRequest): Promise<{ message: string }> {
    return this.http.post<{ message: string }>('/auth/register', data);
  }

  /** Refresh the access token using a refresh token. */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    return this.http.post<AuthTokens>('/auth/refresh-token', { refreshToken });
  }

  /** Get the currently authenticated user. */
  async me(): Promise<User> {
    return this.http.get<User>('/auth/');
  }

  /** Update the currently authenticated user's profile. */
  async updateProfile(data: Partial<User>): Promise<{ message: string }> {
    return this.http.patch<{ message: string }>('/auth/', data);
  }

  /** Change the current user's password. */
  async changePassword(data: {
    oldPassword: string;
    currentPassword: string;
    verifyPassword: string;
  }): Promise<{ message: string }> {
    return this.http.post<{ message: string }>('/auth/change-password', data);
  }

  // ─── Auth Providers ───────────────────────────────────────────────────────

  async getProviders(params?: Record<string, unknown>): Promise<AuthProvider[]> {
    return this.http.get<AuthProvider[]>('/auth/providers/many', params);
  }

  async createProvider(data: {
    name: string;
    type: string;
    enabled: boolean;
    config: Record<string, unknown>;
    meta?: Record<string, unknown>;
  }): Promise<AuthProvider> {
    return this.http.post<AuthProvider>('/auth/providers/one', data);
  }

  async updateProvider(
    providerId: string,
    data: Partial<{ name: string; enabled: boolean; config: Record<string, unknown>; meta: Record<string, unknown> }>,
  ): Promise<AuthProvider> {
    return this.http.patch<AuthProvider>('/auth/providers/one', data, {
      where: { id: { _eq: providerId } },
    });
  }

  async deleteProvider(providerId: string): Promise<AuthProvider> {
    return this.http.delete<AuthProvider>('/auth/providers/one', {
      where: { id: { _eq: providerId } },
    });
  }
}
