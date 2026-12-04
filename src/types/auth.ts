import type { UserProfile, UserStatus } from './user'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface RefreshTokenPayload {
  refreshToken: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  newPassword: string
}

export interface AuthSession {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

export interface AuthUser {
  id: number
  name: string
  email: string
  status: UserStatus
  profile: UserProfile
  permissions: string[]
}

export interface AuthMessageResponse {
  message: string
}
