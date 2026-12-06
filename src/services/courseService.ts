import api from '@/lib/api'
import type { Course, CourseCategory, CourseModule, CourseStudent, Enrollment, ListCoursesParams } from '@/types/course'

export const courseService = {
  async list(_accessToken: string, filters: ListCoursesParams = {}): Promise<Course[]> {
    const { data } = await api.get<Course[]>('/courses', {
      params: filters,
    })
    return data
  },

  async getById(id: number, _accessToken: string): Promise<Course> {
    const { data } = await api.get<Course>(`/courses/${id}`)
    return data
  },

  async listModules(id: number, _accessToken: string): Promise<CourseModule[]> {
    const { data } = await api.get<CourseModule[]>(`/courses/${id}/modules`, {
      params: { page: 1, limit: 100 },
    })
    return data
  },

  async listStudents(id: number, _accessToken: string): Promise<CourseStudent[]> {
    const students: CourseStudent[] = []
    const limit = 100

    for (let page = 1; ; page++) {
      const { data } = await api.get<CourseStudent[]>(`/courses/${id}/students`, {
        params: { page, limit },
      })
      students.push(...data)
      if (data.length < limit) return students
    }
  },

  async listCategories(_accessToken: string): Promise<CourseCategory[]> {
    const { data } = await api.get<{ data: CourseCategory[] }>('/categories', {
      params: { page: 1, limit: 100, status: 'ACTIVE' },
    })
    return data.data
  },

  async getOwnEnrollment(courseId: number, _accessToken: string): Promise<Enrollment | null> {
    const { data } = await api.get<Enrollment[]>('/enrollments', {
      params: { courseId, page: 1, limit: 100 },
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
    _accessToken: string,
    filters: { courseId?: number; status?: Enrollment['status']; page?: number; limit?: number } = {},
  ): Promise<Enrollment[]> {
    const { data } = await api.get<Enrollment[]>('/enrollments', {
      params: { page: 1, limit: 100, ...filters },
    })
    return data
  },
}
