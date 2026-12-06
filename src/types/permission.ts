import type { PaginationMeta } from './profile'

export const PERMISSION_RESOURCES = [
    'USERS',
    'PROFILES',
    'PERMISSIONS',
    'CATEGORIES',
    'COURSES',
    'MODULES',
    'LESSONS',
    'ENROLLMENTS',
    'PROGRESS',
    'ASSESSMENTS',
    'CERTIFICATES',
] as const

export type PermissionResource = (typeof PERMISSION_RESOURCES)[number]

export interface Permission {
    id: number
    name: string
    resource: PermissionResource
    description: string
    createdAt: string
}

export interface CreatePermissionPayload {
    name: string
    resource: PermissionResource
    description: string
}

export type UpdatePermissionPayload = Partial<CreatePermissionPayload>

export interface PaginatedPermissions {
    data: Permission[]
    meta: PaginationMeta
}
