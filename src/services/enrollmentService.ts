import api from '@/lib/api'
import { mapearMatricula, mapearCatalogoMatriculas, type EnrollmentResponse, type CursoMatricula } from '@/data/enrollmentMapper'
import type { CatalogoMatriculas, Enrollment, EnrollmentChanges } from '@/types/enrollment'
import type { User } from '@/types/user'

type NovaMatricula = Pick<Enrollment, 'userId' | 'courseId'>
const LIMITE = 100

async function listarPaginas<T>(rota: string, signal: AbortSignal): Promise<T[]> {
    const itens: T[] = []

    for (let page = 1; ; page++) {
        const { data } = await api.get<T[]>(rota, {
            signal,
            params: { page, limit: LIMITE },
        })
        itens.push(...data)
        if (data.length < LIMITE) return itens
    }
}

export const enrollmentService = {
    async listar(_accessToken: string, signal: AbortSignal): Promise<Enrollment[]> {
        const itens = await listarPaginas<EnrollmentResponse>('/enrollments', signal)
        return itens.map(mapearMatricula)
    },

    async listarCatalogo(_accessToken: string, signal: AbortSignal): Promise<CatalogoMatriculas> {
        const [usuarios, cursos] = await Promise.all([
            listarPaginas<User>('/users', signal),
            listarPaginas<CursoMatricula>('/courses', signal),
        ])

        return mapearCatalogoMatriculas(usuarios, cursos)
    },

    async criar(payload: NovaMatricula, _accessToken: string): Promise<Enrollment> {
        const { data } = await api.post<EnrollmentResponse>('/enrollments', payload)
        return mapearMatricula(data)
    },

    async editar(id: number, payload: EnrollmentChanges, _accessToken: string): Promise<Enrollment> {
        const { data } = await api.patch<EnrollmentResponse>(`/enrollments/${id}`, payload)
        return mapearMatricula(data)
    },

    async cancelar(id: number, _accessToken: string): Promise<Enrollment> {
        const { data } = await api.patch<EnrollmentResponse>(`/enrollments/${id}/cancel`, undefined)
        return mapearMatricula(data)
    },

    async excluir(id: number, _accessToken: string): Promise<void> {
        await api.delete(`/enrollments/${id}`)
    },
}
