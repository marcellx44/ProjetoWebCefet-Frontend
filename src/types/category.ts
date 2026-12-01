import type { PaginationMeta } from './profile'

export type CategoryStatus = 'ACTIVE' | 'INACTIVE'

export interface Category {
    id: number
    name: string
    description: string
    status: CategoryStatus
    createdAt: string
    updatedAt: string
    deletedAt: string | null
}

export interface CreateCategoryPayload {
    name: string
    description: string
}

export interface UpdateCategoryPayload {
    name?: string
    description?: string
    status?: CategoryStatus
}

export interface PaginatedCategories {
    data: Category[]
    meta: PaginationMeta
}
