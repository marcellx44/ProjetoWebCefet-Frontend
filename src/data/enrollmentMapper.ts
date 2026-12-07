import type { CatalogoMatriculas, Enrollment } from '@/types/enrollment'
import type { User } from '@/types/user'

export type EnrollmentResponse = Omit<Enrollment, 'progress'> & { progress: number | string }
export type CursoMatricula = { id: number; title: string; isPublished: boolean }

export function mapearMatricula({ progress, ...dados }: EnrollmentResponse): Enrollment {
    return { ...dados, progress: Number(progress) }
}

export function mapearCatalogoMatriculas(usuarios: User[], cursos: CursoMatricula[]): CatalogoMatriculas {
    return {
        nomesAlunos: Object.fromEntries(usuarios.map(({ id, name }) => [id, name])),
        nomesCursos: Object.fromEntries(cursos.map(({ id, title }) => [id, title])),
        alunosAtivos: usuarios.filter(({ status, profile }) => status === 'ACTIVE' && profile.role === 'STUDENT')
            .map(({ id }) => id),
        cursosPublicados: cursos.filter(({ isPublished }) => isPublished).map(({ id }) => id),
    }
}
