import type { AssessmentAttempt } from '@/types/assessment'

export function getAssessmentStatus(assessment: { attempts: AssessmentAttempt[]; maxAttempts: number }) {
  if (assessment.attempts.some((attempt) => attempt.isApproved)) return 'APROVADA'

  const hasOpenAttempt = assessment.attempts.some((attempt) => attempt.score === null)
  return assessment.attempts.length >= assessment.maxAttempts && !hasOpenAttempt
    ? 'LIMITE ATINGIDO'
    : 'PENDENTE'
}
