import api from '@/lib/api'
import { mapCourseStudents } from '@/data/studentMapper'
import type { CourseStudent, CourseStudentResponse, ListCourseStudentsParams } from '@/types/student'

export const studentService = {
  async listByCourse(courseId: number, params: ListCourseStudentsParams = {}): Promise<CourseStudent[]> {
    const { data } = await api.get<CourseStudentResponse[]>(`/courses/${courseId}/students`, {
      params: { page: 1, limit: 20, ...params },
    })
    return mapCourseStudents(data)
  },
}
