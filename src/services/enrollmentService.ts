import api from '@/lib/api'
import type { CatalogoMatriculas, Enrollment, EnrollmentChanges } from '@/types/enrollment'
import type { User } from '@/types/user'

type NovaMatricula = Pick<Enrollment, 'userId' | 'courseId'>
type EnrollmentResponse = Omit<Enrollment, 'progress'> & { progress: number | string }
type CursoMatricula = { id: number; title: string; isPublished: boolean }

const LIMITE = 100

function configAutenticada(accessToken: string, signal?: AbortSignal) {
    return { headers: { Authorization: `Bearer ${accessToken}` }, signal }
}

function mapearMatricula({ progress, ...dados }: EnrollmentResponse): Enrollment {
    return { ...dados, progress: Number(progress) }
}

async function listarPaginas<T>(rota: string, accessToken: string, signal: AbortSignal): Promise<T[]> {
    const itens: T[] = []

    for (let page = 1; ; page++) {
        const { data } = await api.get<T[]>(rota, {
            ...configAutenticada(accessToken, signal),
            params: { page, limit: LIMITE },
        })
        itens.push(...data)
        if (data.length < LIMITE) return itens
    }
}

export const enrollmentService = {
    async listar(accessToken: string, signal: AbortSignal): Promise<Enrollment[]> {
        const itens = await listarPaginas<EnrollmentResponse>('/enrollments', accessToken, signal)
        return itens.map(mapearMatricula)
    },

    async listarCatalogo(accessToken: string, signal: AbortSignal): Promise<CatalogoMatriculas> {
        const [usuarios, cursos] = await Promise.all([
            listarPaginas<User>('/users', accessToken, signal),
            listarPaginas<CursoMatricula>('/courses', accessToken, signal),
        ])

        return {
            nomesAlunos: Object.fromEntries(usuarios.map(({ id, name }) => [id, name])),
            nomesCursos: Object.fromEntries(cursos.map(({ id, title }) => [id, title])),
            alunosAtivos: usuarios.filter(({ status, profile }) => status === 'ACTIVE' && profile.role === 'STUDENT')
                .map(({ id }) => id),
            cursosPublicados: cursos.filter(({ isPublished }) => isPublished).map(({ id }) => id),
        }
    },

    async criar(payload: NovaMatricula, accessToken: string): Promise<Enrollment> {
        const { data } = await api.post<EnrollmentResponse>('/enrollments', payload, configAutenticada(accessToken))
        return mapearMatricula(data)
    },

    async editar(id: number, payload: EnrollmentChanges, accessToken: string): Promise<Enrollment> {
        const { data } = await api.patch<EnrollmentResponse>(`/enrollments/${id}`, payload, configAutenticada(accessToken))
        return mapearMatricula(data)
    },

    async cancelar(id: number, accessToken: string): Promise<Enrollment> {
        const { data } = await api.patch<EnrollmentResponse>(`/enrollments/${id}/cancel`, undefined, configAutenticada(accessToken))
        return mapearMatricula(data)
    },

    async excluir(id: number, accessToken: string): Promise<void> {
        await api.delete(`/enrollments/${id}`, configAutenticada(accessToken))
    },
}
