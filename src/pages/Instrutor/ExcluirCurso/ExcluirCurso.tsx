import { useRef } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import { DeleteCourseDialog } from '@/components/DeleteCourseDialog/DeleteCourseDialog'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import api from '@/services/api'
import { EditarCurso } from '../EditarCurso/EditarCurso'
import { Painel } from '../Painel/Painel'

interface ExcluirCursoProps {
  basePath?: string
}

interface DeleteNavigationState {
  returnTo?: string
}

export function ExcluirCurso({ basePath = '/instrutor/cursos' }: ExcluirCursoProps) {
  const { course, removeCourse } = useOutletContext<InstructorCourseContext>()
  const location = useLocation()
  const navigate = useNavigate()
  const deletionCompleted = useRef(false)
  const coursePath = `${basePath}/${encodeURIComponent(String(course.id))}`
  const returnTo = (location.state as DeleteNavigationState | null)?.returnTo ?? `${coursePath}/editar`

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      if (deletionCompleted.current) {
        removeCourse()
        navigate(basePath, { replace: true })
      } else {
        navigate(returnTo, { replace: true })
      }
    }
  }

  const handleDelete = async () => {
    await api.delete(`/courses/${encodeURIComponent(String(course.id))}`)
    deletionCompleted.current = true
  }

  return (
    <>
      {returnTo === '/instrutor/painel' ? <Painel /> : <EditarCurso basePath={basePath} />}
      <DeleteCourseDialog
        course={course}
        open
        onOpenChange={handleOpenChange}
        onDelete={handleDelete}
      />
    </>
  )
}
