import api from '@/lib/api'
import type { CreatePermissionPayload, PaginatedPermissions, Permission, PermissionResource } from '@/types/permission'

interface ListPermissionsParams {
    page: number
    limit: number
    resource?: PermissionResource
}

export const permissionService = {
    async list(params: ListPermissionsParams, signal: AbortSignal): Promise<PaginatedPermissions> {
        const { data } = await api.get<PaginatedPermissions>('/permissions', {
            params,
            signal,
        })
        return data
    },

    async create(payload: CreatePermissionPayload): Promise<Permission> {
        const { data } = await api.post<Permission>('/permissions', payload)
        return data
    },
}
