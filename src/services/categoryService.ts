import api from './api'
import { authHeaders } from '@/lib/authHeaders'
import type { Category, CreateCategoryPayload, PaginatedCategories, UpdateCategoryPayload } from '@/types/category'

export const categoryService = {
    async list(page: number, limit: number, signal: AbortSignal): Promise<PaginatedCategories> {
        const { data } = await api.get<PaginatedCategories>('/categories', {
            params: { page, limit, sortBy: 'name', order: 'asc' },
            headers: authHeaders(),
            signal,
        })
        return data
    },

    async create(payload: CreateCategoryPayload): Promise<Category> {
        const { data } = await api.post<Category>('/categories', payload, {
            headers: authHeaders(),
        })
        return data
    },

    async update(id: number, payload: UpdateCategoryPayload): Promise<Category> {
        const { data } = await api.patch<Category>(`/categories/${id}`, payload, {
            headers: authHeaders(),
        })
        return data
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/categories/${id}`, { headers: authHeaders() })
    },
}
