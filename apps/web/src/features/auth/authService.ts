import { api } from '../../services/api';
import type {
  IAuthResponse,
  IApiResponse,
  IUser,
  ITokenPair,
} from '@mindloom/shared-types';

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<IAuthResponse> {
    const { data } = await api.post<IApiResponse<IAuthResponse>>('/auth/register', payload);
    return data.data;
  },

  async login(payload: LoginPayload): Promise<IAuthResponse> {
    const { data } = await api.post<IApiResponse<IAuthResponse>>('/auth/login', payload);
    return data.data;
  },

  async refreshToken(refreshToken: string): Promise<{ tokens: ITokenPair }> {
    const { data } = await api.post<IApiResponse<{ tokens: ITokenPair }>>('/auth/refresh', {
      refreshToken,
    });
    return data.data;
  },

  async logout(refreshToken?: string): Promise<void> {
    await api.post('/auth/logout', { refreshToken });
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<string> {
    const { data } = await api.post<IApiResponse<null>>('/auth/forgot-password', payload);
    return data.message;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<string> {
    const { data } = await api.post<IApiResponse<null>>('/auth/reset-password', payload);
    return data.message;
  },

  async getMe(): Promise<IUser> {
    const { data } = await api.get<IApiResponse<{ user: IUser }>>('/auth/me');
    return data.data.user;
  },
};
