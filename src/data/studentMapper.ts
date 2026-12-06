import type { CourseStudent, CourseStudentResponse } from '@/types/student'

export function mapCourseStudents(students: CourseStudentResponse[]): CourseStudent[] {
  return students.map(({ progress, enrolledAt, ...student }) => ({
    ...student,
    progress: Number(progress),
    enrolledAt: new Intl.DateTimeFormat('pt-BR').format(new Date(enrolledAt)),
  }))
}
