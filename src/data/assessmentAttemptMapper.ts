import type { InstructorAssessmentAttempt, AssessmentAttempt } from '@/types/assessment'
import type { CourseStudent } from '@/types/course'

export function mapInstructorAssessmentAttempts(
  attempts: AssessmentAttempt[],
  students: CourseStudent[],
  maxAttempts: number,
): InstructorAssessmentAttempt[] {
  const studentsByEnrollment = new Map(students.map((student) => [student.enrollmentId, student]))
  const attemptsByEnrollment = new Map<number, AssessmentAttempt[]>()

  attempts.forEach((attempt) => {
    const enrollmentAttempts = attemptsByEnrollment.get(attempt.enrollmentId) ?? []
    enrollmentAttempts.push(attempt)
    attemptsByEnrollment.set(attempt.enrollmentId, enrollmentAttempts)
  })

  return Array.from(attemptsByEnrollment, ([enrollmentId, enrollmentAttempts]) => {
    const student = studentsByEnrollment.get(enrollmentId)
    const lastAttempt = enrollmentAttempts.reduce((latest, attempt) => (
      new Date(attempt.createdAt).getTime() > new Date(latest.createdAt).getTime() ? attempt : latest
    ))
    const score = Math.max(...enrollmentAttempts.map((attempt) => Number(attempt.score ?? 0)))
    const status: InstructorAssessmentAttempt['status'] = enrollmentAttempts.some((attempt) => attempt.isApproved === true)
      ? 'APROVADO'
      : enrollmentAttempts.length >= maxAttempts ? 'REPROVADO' : 'EM ANDAMENTO'

    return {
      id: enrollmentId,
      name: student?.name ?? `Matrícula #${enrollmentId}`,
      email: student?.email ?? '',
      score,
      attemptNumber: enrollmentAttempts.length,
      createdAt: lastAttempt.createdAt,
      status,
    }
  }).sort((first, second) => first.name.localeCompare(second.name, 'pt-BR'))
}
