import api from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import type { CreateUserPayload, UpdateUserPayload, User, UserStatus } from '@/types/user'

export interface ListUsersParams {
  status?: UserStatus
  profileId?: number
}

export const userService = {
  async list(params: ListUsersParams): Promise<User[]> {
    const { data } = await api.get<User[]>('/users', {
      headers: authHeaders(),
      params: { ...params, page: 1, limit: 100 },
    })
    return data
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const { data } = await api.post<User>('/users', payload, { headers: authHeaders() })
    return data
  },

  async update(id: number, payload: UpdateUserPayload): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, payload, { headers: authHeaders() })
    return data
  },

  async updateStatus(id: number, status: UserStatus): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}/status`, { status }, { headers: authHeaders() })
    return data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/users/${id}`, { headers: authHeaders() })
  },
}
