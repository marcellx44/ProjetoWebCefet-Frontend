import api from '@/lib/api'
import type { CatalogoMatriculas, Enrollment, EnrollmentChanges } from '@/types/enrollment'
import type { User } from '@/types/user'

type NovaMatricula = Pick<Enrollment, 'userId' | 'courseId'>
type EnrollmentResponse = Omit<Enrollment, 'progress'> & { progress: number | string }
type CursoMatricula = { id: number; title: string; isPublished: boolean }

const LIMITE = 100

function mapearMatricula({ progress, ...dados }: EnrollmentResponse): Enrollment {
    return { ...dados, progress: Number(progress) }
}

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

        return {
            nomesAlunos: Object.fromEntries(usuarios.map(({ id, name }) => [id, name])),
            nomesCursos: Object.fromEntries(cursos.map(({ id, title }) => [id, title])),
            alunosAtivos: usuarios.filter(({ status, profile }) => status === 'ACTIVE' && profile.role === 'STUDENT')
                .map(({ id }) => id),
            cursosPublicados: cursos.filter(({ isPublished }) => isPublished).map(({ id }) => id),
        }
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
