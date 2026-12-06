import { Navigate, Outlet, useOutletContext, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { getAuthSession } from '@/lib/authSession'
import { useInstructorCourses } from '@/hooks/useInstructorCourses'
import { useInstructorCourse } from '@/hooks/useInstructorCourse'
import type { InstructorCourse } from '@/types/instructorCourse'

export type { InstructorCourse } from '@/types/instructorCourse'
export type InstructorCoursesContext = Omit<ReturnType<typeof useInstructorCourses>, 'courses'> & { courses: InstructorCourse[] }
export type InstructorCourseContext = InstructorCoursesContext & Omit<ReturnType<typeof useInstructorCourse>, 'course'> & { course: InstructorCourse }

export function InstructorCoursesProvider() {
  const session = getAuthSession()
  const allowed = session?.user.profile.role === 'INSTRUCTOR' || session?.user.profile.role === 'ADMIN'
  const data = useInstructorCourses(allowed)

  if (!session) return <Navigate to="/login" replace />
  if (!allowed) return <Navigate to="/403" replace />
  if (data.error) return <div role="alert" className="space-y-3"><p>{data.error}</p><Button onClick={data.retryLoad}>Tentar novamente</Button></div>
  if (!data.courses) return <p role="status">Carregando cursos…</p>

  return <Outlet context={{ ...data, courses: data.courses } satisfies InstructorCoursesContext} />
}

export function InstructorCourseProvider() {
  const { id } = useParams<{ id: string }>()
  const parent = useOutletContext<InstructorCoursesContext>()
  const data = useInstructorCourse(Number(id), parent.categories, parent.reload)

  if (data.error) return <div role="alert" className="space-y-3"><p>{data.error}</p><Button onClick={data.retryLoad}>Tentar novamente</Button></div>
  if (!data.course) return <p role="status">Carregando curso…</p>

  return <Outlet key={data.course.id} context={{ ...parent, ...data, course: data.course } satisfies InstructorCourseContext} />
}
