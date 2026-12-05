import type { Enrollment } from '@/types/enrollment'

export const nomesAlunosMock: Partial<Record<number, string>> = {
    42: 'Ana Souza',
    43: 'Bruno Carvalho',
    44: 'Camila Rocha',
    47: 'Felipe Nunes',
}

export const nomesCursosMock: Partial<Record<number, string>> = {
    12: 'NestJS do Zero',
    13: 'PostgreSQL na Prática',
    14: 'Docker para Devs',
}

const datasSimuladas = {
    createdAt: '2026-09-03T12:00:00.000Z',
    updatedAt: '2026-09-14T12:00:00.000Z',
    deletedAt: null,
}

export const matriculasMock: Enrollment[] = [
    { id: 1, userId: 42, courseId: 12, status: 'ACTIVE', progress: 50, ...datasSimuladas },
    { id: 2, userId: 43, courseId: 12, status: 'ACTIVE', progress: 75, ...datasSimuladas },
    { id: 3, userId: 44, courseId: 12, status: 'COMPLETED', progress: 100, ...datasSimuladas },
    { id: 4, userId: 47, courseId: 12, status: 'CANCELLED', progress: 25, ...datasSimuladas },
    { id: 5, userId: 42, courseId: 13, status: 'COMPLETED', progress: 100, ...datasSimuladas },
    { id: 6, userId: 43, courseId: 14, status: 'ACTIVE', progress: 0, ...datasSimuladas },
    { id: 7, userId: 44, courseId: 13, status: 'ACTIVE', progress: 30, ...datasSimuladas },
]
