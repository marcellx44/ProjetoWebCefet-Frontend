import { Navigate, useNavigate, useParams } from 'react-router'
import LayoutAluno from '@/components/AlunoComponents/LayoutAluno'
import AulaCurso from '@/components/AulaCurso/AulaCurso'
import { getAuthSession } from '@/lib/authSession'

export default function Aula() {
  const { id, aulaId } = useParams()
  const navigate = useNavigate()
  const session = getAuthSession()

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  const courseId = Number(id)
  const lessonId = Number(aulaId)

  return (
    <LayoutAluno caminho={`~/aluno/cursos/${id}/aulas/${aulaId}`}>
      <AulaCurso
        key={`${courseId}:${lessonId}`}
        courseId={courseId}
        lessonId={lessonId}
        accessToken={session.tokens.accessToken}
        onSelectLesson={(nextLessonId) => navigate(`/aluno/cursos/${courseId}/aulas/${nextLessonId}`)}
      />
    </LayoutAluno>
  )
}
