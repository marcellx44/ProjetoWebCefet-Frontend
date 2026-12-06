import api from './api'
import type { Course, CourseCategory, CourseModule, Enrollment, ListCoursesParams } from '@/types/course'

export const courseService = {
  async list(accessToken: string, filters: ListCoursesParams = {}): Promise<Course[]> {
    const { data } = await api.get<Course[]>('/courses', {
      params: filters,
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async getById(id: number, accessToken: string): Promise<Course> {
    const { data } = await api.get<Course>(`/courses/${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async listModules(id: number, accessToken: string): Promise<CourseModule[]> {
    const { data } = await api.get<CourseModule[]>(`/courses/${id}/modules`, {
      params: { page: 1, limit: 100 },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async listCategories(accessToken: string): Promise<CourseCategory[]> {
    const { data } = await api.get<{ data: CourseCategory[] }>('/categories', {
      params: { page: 1, limit: 100, status: 'ACTIVE' },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data.data
  },

  async getOwnEnrollment(courseId: number, accessToken: string): Promise<Enrollment | null> {
    const { data } = await api.get<Enrollment[]>('/enrollments', {
      params: { courseId, page: 1, limit: 100 },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
      .filter((enrollment) => enrollment.courseId === courseId)
      .sort((left, right) => {
        const priority = (status: Enrollment['status']) => status === 'ACTIVE' ? 2 : status === 'COMPLETED' ? 1 : 0
        return priority(right.status) - priority(left.status)
          || Date.parse(right.createdAt) - Date.parse(left.createdAt)
      })[0] ?? null
  },

  async listOwnEnrollments(
    accessToken: string,
    filters: { courseId?: number; status?: Enrollment['status']; page?: number; limit?: number } = {},
  ): Promise<Enrollment[]> {
    const { data } = await api.get<Enrollment[]>('/enrollments', {
      params: { page: 1, limit: 100, ...filters },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },
}
