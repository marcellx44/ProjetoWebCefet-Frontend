export type StudentEnrollmentStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED'

export interface CourseStudentResponse {
  id: number
  name: string
  email: string
  enrollmentId: number
  status: StudentEnrollmentStatus
  progress: number | string
  enrolledAt: string
}

export interface CourseStudent {
  id: number
  enrollmentId: number
  name: string
  email: string
  status: StudentEnrollmentStatus
  progress: number
  enrolledAt: string
}

export interface ListCourseStudentsParams {
  status?: 'ACTIVE' | 'CANCELED' | 'COMPLETED'
  progress?: number
  page?: number
  limit?: number
}
