export interface Certificate {
    id: number
    userId: number
    courseId: number
    code: string
    status: 'VALID' | 'REVOKED'
    issuedAt: string
}
