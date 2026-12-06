import api from './api'
import { authHeaders } from '@/lib/authHeaders'
import type { CreatePermissionPayload, PaginatedPermissions, Permission, PermissionResource, UpdatePermissionPayload } from '@/types/permission'

interface ListPermissionsParams {
    page: number
    limit: number
    resource?: PermissionResource
}

export const permissionService = {
    async list(params: ListPermissionsParams, signal: AbortSignal): Promise<PaginatedPermissions> {
        const { data } = await api.get<PaginatedPermissions>('/permissions', {
            params,
            headers: authHeaders(),
            signal,
        })
        return data
    },

    async listAll(signal: AbortSignal): Promise<Permission[]> {
        const limit = 100
        const firstPage = await permissionService.list({ page: 1, limit }, signal)
        const permissions = [...firstPage.data]

        for (let page = 2; page <= firstPage.meta.totalPages; page++) {
            const { data } = await permissionService.list({ page, limit }, signal)
            permissions.push(...data)
        }

        return permissions
    },

    async create(payload: CreatePermissionPayload): Promise<Permission> {
        const { data } = await api.post<Permission>('/permissions', payload, {
            headers: authHeaders(),
        })
        return data
    },

    async update(id: number, payload: UpdatePermissionPayload): Promise<Permission> {
        const { data } = await api.patch<Permission>(`/permissions/${id}`, payload, { headers: authHeaders() })
        return data
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/permissions/${id}`, { headers: authHeaders() })
    },
}
