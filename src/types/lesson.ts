import type { PaginationMeta } from './profile'

export type LessonType = 'VIDEO' | 'ARTICLE' | 'QUIZ'

export interface Lesson {
  id: number
  moduleId: number
  order: number
  title: string
  content: string
  type: LessonType
  createdAt: string
  updatedAt: string
}

export interface LessonListItemResponse {
  id: number
  module_id: number
  order: number
  title: string
  content: string
  type: LessonType
  created_at: string
  updated_at: string
}

export interface ListLessonsParams {
  moduleId?: number
  type?: LessonType
  page?: number
  limit?: number
}

export interface LessonListResponse {
  data: LessonListItemResponse[]
  meta: PaginationMeta
}

export interface PaginatedLessons {
  data: Lesson[]
  meta: PaginationMeta
}

export interface CreateLessonPayload {
  moduleId: number
  title: string
  content: string
  type: LessonType
  order?: number
}

export type UpdateLessonPayload = Partial<CreateLessonPayload>
