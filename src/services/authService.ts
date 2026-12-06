import api from '@/lib/api'
import type {
  AuthMessageResponse,
  AuthSession,
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  RefreshTokenPayload,
  RegisterPayload,
  ResetPasswordPayload,
} from '@/types/auth'

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    const { data } = await api.post<AuthSession>('/auth/login', payload)
    return data
  },

  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await api.post<AuthUser>('/auth/register', payload)
    return data
  },

  async getMe(accessToken: string): Promise<AuthUser> {
    const { data } = await api.get<AuthUser>('/auth/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async refresh(payload: RefreshTokenPayload): Promise<AuthSession> {
    const { data } = await api.post<AuthSession>('/auth/refresh', payload)
    return data
  },

  async logout(payload: RefreshTokenPayload, accessToken: string): Promise<void> {
    await api.post('/auth/logout', payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<AuthMessageResponse> {
    const { data } = await api.post<AuthMessageResponse>('/auth/forgot-password', payload)
    return data
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<AuthMessageResponse> {
    const { data } = await api.post<AuthMessageResponse>('/auth/reset-password', payload)
    return data
  },
}
