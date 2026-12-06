export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type CourseModuleStatus = 'ACTIVE' | 'INACTIVE'
export type EnrollmentStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED'

export interface Course {
  id: number
  title: string
  description: string
  categoryId: number
  instructorId: number
  level: CourseLevel
  isPublished: boolean
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface CourseModule {
  id: number
  courseId: number
  title: string
  description: string
  order: number
  status: CourseModuleStatus
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface CourseStudent {
  id: number
  name: string
  email: string
  enrollmentId: number
}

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

export interface CourseCategory {
  id: number
  name: string
  description: string
  status: 'ACTIVE' | 'INACTIVE'
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface ListCoursesParams {
  page?: number
  limit?: number
  categoryId?: number
  level?: CourseLevel
}
