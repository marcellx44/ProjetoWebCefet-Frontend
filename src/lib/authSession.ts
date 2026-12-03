import type { AuthSession, AuthUser } from '@/types/auth'

interface StoredAuthSession {
  tokens: AuthSession
  user: AuthUser
}

const sessionKey = 'cursoscefet:auth'

export function saveAuthSession(tokens: AuthSession, user: AuthUser) {
  window.sessionStorage.setItem(sessionKey, JSON.stringify({ tokens, user }))
}

export function getAuthSession(): StoredAuthSession | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = window.sessionStorage.getItem(sessionKey)
    if (!stored) return null
    const session = JSON.parse(stored)
    if (
      typeof session?.tokens?.accessToken !== 'string'
      || typeof session?.tokens?.refreshToken !== 'string'
      || typeof session?.user?.id !== 'number'
      || typeof session?.user?.name !== 'string'
      || !['ADMIN', 'INSTRUCTOR', 'STUDENT'].includes(session?.user?.profile?.role)
    ) return null

    return session
  } catch {
    return null
  }
}

export function clearAuthSession() {
  window.sessionStorage.removeItem(sessionKey)
}
