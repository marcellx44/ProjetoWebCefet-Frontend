import api from '@/lib/api'
import type { Course, CourseCategory, CourseModule, CourseStudent, Enrollment, ListCoursesParams } from '@/types/course'

export type CoursePayload = Pick<Course, 'title' | 'description' | 'categoryId' | 'instructorId' | 'level'>

export const courseService = {
  async listAll(): Promise<Course[]> {
    const courses: Course[] = []
    for (let page = 1; ; page++) {
      const rows = await courseService.list('', { page, limit: 100 })
      courses.push(...rows)
      if (rows.length < 100) return courses
    }
  },

  async create(payload: CoursePayload): Promise<Course> {
    const { data } = await api.post<Course>('/courses', payload)
    return data
  },

  async update(id: number, payload: Partial<CoursePayload>): Promise<Course> {
    const { data } = await api.patch<Course>(`/courses/${id}`, payload)
    return data
  },

  async publish(id: number): Promise<Course> {
    const { data } = await api.patch<Course>(`/courses/${id}/publish`)
    return data
  },

  async unpublish(id: number): Promise<Course> {
    const { data } = await api.patch<Course>(`/courses/${id}/unpublish`)
    return data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/courses/${id}`)
  },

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
    const modules: CourseModule[] = []
    for (let page = 1; ; page++) {
      const { data } = await api.get<CourseModule[]>(`/courses/${id}/modules`, { params: { page, limit: 100 } })
      modules.push(...data)
      if (data.length < 100) return modules
    }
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

  async listCategories(_accessToken: string, activeOnly = true): Promise<CourseCategory[]> {
    const categories: CourseCategory[] = []
    for (let page = 1; ; page++) {
      const { data } = await api.get<{ data: CourseCategory[] }>('/categories', {
        params: { page, limit: 100, status: activeOnly ? 'ACTIVE' : undefined },
      })
      categories.push(...data.data)
      if (data.data.length < 100) return categories
    }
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
