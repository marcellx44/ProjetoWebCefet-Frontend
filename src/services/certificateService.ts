import type { PaginationMeta } from '@/types/profile'
import type { Certificate } from '@/types/certificate'

export const alunosCertificados = new Map([
    [42, 'Ana Souza'],
    [43, 'Bruno Carvalho'],
    [44, 'Camila Rocha'],
])

export const cursosCertificados = new Map([
    [12, 'NestJS do Zero'],
    [13, 'PostgreSQL na Prática'],
    [14, 'Docker para Devs'],
])

const matriculasAptas = new Map([
    [42, [12, 13]],
    [44, [12, 14]],
])

const certificadosIniciais: Certificate[] = [
    { id: 42, userId: 42, courseId: 12, code: 'CERT-2026-0042', status: 'VALID', issuedAt: '2026-10-21T12:00:00Z' },
    { id: 31, userId: 42, courseId: 13, code: 'CERT-2026-0031', status: 'VALID', issuedAt: '2026-09-02T12:00:00Z' },
    { id: 17, userId: 44, courseId: 14, code: 'CERT-2026-0017', status: 'REVOKED', issuedAt: '2026-07-15T12:00:00Z' },
]

export class ErroCertificado extends Error {
    readonly status: number

    constructor(status: number, mensagem: string) {
        super(mensagem)
        this.status = status
    }
}

export function criarServicoCertificados() {
    let certificados = certificadosIniciais
    let proximoId = Math.max(...certificados.map(({ id }) => id)) + 1

    return {
        async listar({ page, limit }: { page: number; limit: number }): Promise<{ data: Certificate[]; meta: PaginationMeta }> {
            const inicio = (page - 1) * limit
            const total = certificados.length
            return {
                data: certificados.slice(inicio, inicio + limit),
                meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
            }
        },
        async emitir({ userId, courseId }: Pick<Certificate, 'userId' | 'courseId'>): Promise<Certificate> {
            if (!alunosCertificados.has(userId)) throw new ErroCertificado(404, 'Aluno não encontrado.')
            if (!cursosCertificados.has(courseId)) throw new ErroCertificado(404, 'Curso não encontrado.')
            if (!matriculasAptas.get(userId)?.includes(courseId)) {
                throw new ErroCertificado(422, 'O aluno precisa concluir a matrícula com 100% e ser aprovado na avaliação final, quando houver.')
            }
            if (certificados.some((item) => item.userId === userId && item.courseId === courseId && item.status === 'VALID')) {
                throw new ErroCertificado(409, 'Já existe um certificado válido para este aluno e curso.')
            }

            const id = proximoId++
            const issuedAt = new Date().toISOString()
            const certificado: Certificate = {
                id, userId, courseId, issuedAt, status: 'VALID',
                code: `CERT-${issuedAt.slice(0, 4)}-${String(id).padStart(4, '0')}`,
            }
            certificados = [certificado, ...certificados]
            return certificado
        },
    }
}
