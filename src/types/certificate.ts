import type { PaginationMeta } from './profile'

export type CertificateStatus = 'VALID' | 'REVOKED'

export interface Certificate {
  id: number
  userId: number
  courseId: number
  code: string
  status: CertificateStatus
  issuedAt: string
}

export interface CertificateListResponse {
  data: Certificate[]
  meta: PaginationMeta
}
