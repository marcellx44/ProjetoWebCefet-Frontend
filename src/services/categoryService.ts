import api from '@/lib/api'
import type { Category, CreateCategoryPayload, PaginatedCategories, UpdateCategoryPayload, CategoryStatus } from '@/types/category'

export interface CategoryFilters {
    name?: string
    status?: CategoryStatus
}

export const categoryService = {
    async list(page: number, limit: number, signal: AbortSignal, filters: CategoryFilters = {}): Promise<PaginatedCategories> {
        const { data } = await api.get<PaginatedCategories>('/categories', {
            params: { ...filters, page, limit, sortBy: 'name', order: 'asc' },
            signal,
        })
        return data
    },

    async create(payload: CreateCategoryPayload): Promise<Category> {
        const { data } = await api.post<Category>('/categories', payload)
        return data
    },

    async update(id: number, payload: UpdateCategoryPayload): Promise<Category> {
        const { data } = await api.patch<Category>(`/categories/${id}`, payload)
        return data
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/categories/${id}`)
    },
}
