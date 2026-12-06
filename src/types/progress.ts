export interface Progress {
  id: number
  enrollmentId: number
  lessonId: number
  completed: boolean
  completedAt: string | null
  createdAt: string
}

export interface ProgressDetails extends Progress {
  userId: number
  courseId: number
  enrollmentStatus: 'ACTIVE' | 'CANCELLED' | 'COMPLETED'
  instructorId: number
}

export interface CreateProgressPayload {
  enrollmentId: number
  lessonId: number
}

export interface UpdateProgressPayload {
  completed: boolean
}
