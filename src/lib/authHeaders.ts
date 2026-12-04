import { getAuthSession } from './authSession'

export function authHeaders() {
  return { Authorization: `Bearer ${getAuthSession()?.tokens.accessToken ?? ''}` }
}
