import api from '@/lib/api'
import { certificateService } from './certificateService'
import type { PaginationMeta } from '@/types/profile'
import type { PaginatedUsers, User } from '@/types/user'

export interface AdminPanelSummary {
    categories: number
    profiles: number
    permissions: number
    certificates: number
}

export const adminPanelService = {
    async getSummary(signal: AbortSignal): Promise<AdminPanelSummary> {
        const config = { params: { page: 1, limit: 1 }, signal }
        const [categories, profiles, permissions, certificates] = await Promise.all([
            api.get<{ meta: PaginationMeta }>('/categories', config),
            api.get<{ meta: PaginationMeta }>('/profiles', config),
            api.get<{ meta: PaginationMeta }>('/permissions', config),
            certificateService.list(1, 1, signal),
        ])

        return {
            categories: categories.data.meta.total,
            profiles: profiles.data.meta.total,
            permissions: permissions.data.meta.total,
            certificates: certificates.meta.total,
        }
    },

    async listRecentUsers(signal: AbortSignal): Promise<User[]> {
        const { data } = await api.get<PaginatedUsers>('/users', {
            params: { page: 1, limit: 4, sortBy: 'createdAt', order: 'desc' },
            signal,
        })
        return data.data
    },
}
