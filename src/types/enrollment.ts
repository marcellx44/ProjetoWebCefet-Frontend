export type EnrollmentStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED'

export interface Enrollment {
    id: number
    userId: number
    courseId: number
    status: EnrollmentStatus
    progress: number
    createdAt: string
    updatedAt: string
    deletedAt: string | null
}

export type FiltrosMatriculas = {
    courseId: number | 'all'
    status: EnrollmentStatus | 'all'
}

export type StatusEditavel = Exclude<EnrollmentStatus, 'CANCELLED'>

export type EnrollmentChanges = {
    status: StatusEditavel
    progress: number
}

export type NomesMatriculas = Partial<Record<number, string>>

export type CatalogoMatriculas = {
    nomesAlunos: NomesMatriculas
    nomesCursos: NomesMatriculas
    alunosAtivos: number[]
    cursosPublicados: number[]
}
