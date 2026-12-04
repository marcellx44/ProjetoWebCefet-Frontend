import api from './api'
import type { User } from '@/types/user'

export interface UpdateOwnProfilePayload {
  name: string
  email: string
}

export interface UpdateOwnPasswordPayload {
  currentPassword: string
  newPassword: string
}

export const userService = {
  async updateOwnProfile(
    id: number,
    payload: UpdateOwnProfilePayload,
    accessToken: string,
  ): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async updateOwnPassword(
    id: number,
    payload: UpdateOwnPasswordPayload,
    accessToken: string,
  ): Promise<{ message: string }> {
    const { data } = await api.patch<{ message: string }>(`/users/${id}/password`, payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },
}
