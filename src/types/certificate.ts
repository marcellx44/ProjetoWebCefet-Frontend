import type { PaginationMeta } from './profile'

export interface Certificate {
    id: number
    userId: number
    courseId: number
    code: string
    status: 'VALID' | 'REVOKED'
    issuedAt: string
}

export type CreateCertificatePayload = Pick<Certificate, 'userId' | 'courseId'>

export interface PaginatedCertificates {
    data: Certificate[]
    meta: PaginationMeta
}
