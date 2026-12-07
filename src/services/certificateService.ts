import api from '@/lib/api'
import type { Certificate, CreateCertificatePayload, PaginatedCertificates } from '@/types/certificate'
import type { User } from '@/types/user'

type CertificateCourse = { id: number; title: string }

export interface CertificateFilters {
  userId?: number
  courseId?: number
  status?: Certificate['status']
}

export const certificateService = {
  async listMine(_accessToken: string): Promise<Certificate[]> {
    const { data } = await api.get<PaginatedCertificates>('/certificates', {
      params: { page: 1, limit: 100, sortBy: 'issuedAt', order: 'desc' },
    })
    return data.data
  },

  verificationUrl(code: string): string {
    return `${api.defaults.baseURL}/certificates/verify/${encodeURIComponent(code)}`
  },

  async list(page: number, limit: number, signal: AbortSignal, filters: CertificateFilters = {}): Promise<PaginatedCertificates> {
    const { data } = await api.get<PaginatedCertificates>('/certificates', {
      params: { ...filters, page, limit, sortBy: 'id', order: 'desc' },
      signal,
    })
    return data
  },

  async create(payload: CreateCertificatePayload): Promise<Certificate> {
    const { data } = await api.post<Certificate>('/certificates', payload)
    return data
  },

  async listCourses(signal: AbortSignal): Promise<Map<number, string>> {
    const cursos = new Map<number, string>()
    const limit = 100

    for (let page = 1; ; page++) {
      const { data } = await api.get<CertificateCourse[]>('/courses', {
        params: { page, limit },
        signal,
      })
      for (const { id, title } of data) cursos.set(id, title)
      if (data.length < limit) return cursos
    }
  },

  async listStudentNames(ids: number[], signal: AbortSignal): Promise<Map<number, string>> {
    const respostas = await Promise.allSettled([...new Set(ids)].map(async (id) => {
      const { data } = await api.get<Pick<User, 'id' | 'name'>>(`/users/${id}`, {
        signal,
      })
      return [id, data.name] as const
    }))
    return new Map(respostas.flatMap((resposta) => resposta.status === 'fulfilled' ? [resposta.value] : []))
  },
}
