import api from '@/lib/api'
import type { CreateUserPayload, UpdateUserPayload, User, UserStatus } from '@/types/user'

export interface ListUsersParams {
  status?: UserStatus
  profileId?: number
}

export interface UpdateOwnProfilePayload {
  name: string
  email: string
}

export interface UpdateOwnPasswordPayload {
  currentPassword: string
  newPassword: string
}

export const userService = {
  async getById(id: number): Promise<User> {
    const { data } = await api.get<User>(`/users/${id}`)
    return data
  },

  async list(params: ListUsersParams): Promise<User[]> {
    const { data } = await api.get<User[]>('/users', {
      params: { ...params, page: 1, limit: 100 },
    })
    return data
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const { data } = await api.post<User>('/users', payload)
    return data
  },

  async update(id: number, payload: UpdateUserPayload): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, payload)
    return data
  },

  async updateStatus(id: number, status: UserStatus): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}/status`, { status })
    return data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/users/${id}`)
  },

  async updateOwnProfile(
    id: number,
    payload: UpdateOwnProfilePayload,
    _accessToken: string,
  ): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, payload)
    return data
  },

  async updateOwnPassword(
    id: number,
    payload: UpdateOwnPasswordPayload,
    _accessToken: string,
  ): Promise<{ message: string }> {
    const { data } = await api.patch<{ message: string }>(`/users/${id}/password`, payload)
    return data
  },
}
