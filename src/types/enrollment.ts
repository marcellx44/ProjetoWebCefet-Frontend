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
