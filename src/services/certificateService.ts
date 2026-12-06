import api from '@/lib/api'
import { authHeaders } from '@/lib/authHeaders'
import type { Certificate, CreateCertificatePayload, PaginatedCertificates } from '@/types/certificate'
import type { User } from '@/types/user'

type CertificateCourse = { id: number; title: string }

export const certificateService = {
    async list(page: number, limit: number, signal: AbortSignal): Promise<PaginatedCertificates> {
        const { data } = await api.get<PaginatedCertificates>('/certificates', {
            params: { page, limit, sortBy: 'id', order: 'desc' },
            headers: authHeaders(),
            signal,
        })
        return data
    },

    async create(payload: CreateCertificatePayload): Promise<Certificate> {
        const { data } = await api.post<Certificate>('/certificates', payload, {
            headers: authHeaders(),
        })
        return data
    },

    async listCourses(signal: AbortSignal): Promise<Map<number, string>> {
        const cursos = new Map<number, string>()
        const limit = 100

        for (let page = 1; ; page++) {
            const { data } = await api.get<CertificateCourse[]>('/courses', {
                params: { page, limit },
                headers: authHeaders(),
                signal,
            })
            for (const { id, title } of data) cursos.set(id, title)
            if (data.length < limit) return cursos
        }
    },

    async listStudentNames(ids: number[], signal: AbortSignal): Promise<Map<number, string>> {
        const respostas = await Promise.allSettled([...new Set(ids)].map(async (id) => {
            const { data } = await api.get<Pick<User, 'id' | 'name'>>(`/users/${id}`, {
                headers: authHeaders(),
                signal,
            })
            return [id, data.name] as const
        }))
        return new Map(respostas.flatMap((resposta) => resposta.status === 'fulfilled' ? [resposta.value] : []))
    },
}
