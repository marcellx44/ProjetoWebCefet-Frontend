import api from '@/lib/api'
import type { PaginatedProfiles, Profile, ProfileDetail, ProfileStatus } from '@/types/profile'

export type CreateProfilePayload = Pick<Profile, 'name' | 'role' | 'description'>
export type UpdateProfilePayload = Partial<CreateProfilePayload & Pick<Profile, 'status'> & { permissionIds: number[] }>

export const profileService = {
  async list(params: { status?: ProfileStatus } = {}): Promise<Profile[]> {
    const { data } = await api.get<PaginatedProfiles>('/profiles', {
      params: { ...params, limit: 100 },
    })
    return data.data
  },

  async create(payload: CreateProfilePayload): Promise<Profile> {
    const { data } = await api.post<Profile>('/profiles', payload)
    return data
  },

  async getById(id: number, signal: AbortSignal): Promise<ProfileDetail> {
    const { data } = await api.get<ProfileDetail>(`/profiles/${id}`, { signal })
    return data
  },

  async update(id: number, payload: UpdateProfilePayload): Promise<ProfileDetail> {
    const { data } = await api.patch<ProfileDetail>(`/profiles/${id}`, payload)
    return data
  },
}
