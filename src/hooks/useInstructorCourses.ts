import { useCallback, useEffect, useState } from 'react'
import { mapInstructorCourses } from '@/data/courseMapper'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { courseService } from '@/services/courseService'
import type { CourseCategory } from '@/types/course'
import type { InstructorCourse } from '@/types/instructorCourse'
import type { CourseFormValues } from '@/components/CourseForm/CourseForm'

export function useInstructorCourses(enabled: boolean) {
  const [courses, setCourses] = useState<InstructorCourse[] | null>(null)
  const [categories, setCategories] = useState<CourseCategory[]>([])
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const load = useCallback(async () => {
    const [rows, categoryRows] = await Promise.all([
      courseService.listAll(), courseService.listCategories('', false),
    ])
    return { courses: mapInstructorCourses(rows, categoryRows), categories: categoryRows }
  }, [])

  useEffect(() => {
    if (!enabled) return
    let active = true
    load().then((data) => {
      if (!active) return
      setCourses(data.courses)
      setCategories(data.categories)
      setError('')
    }).catch((error) => {
      if (active) setError(getAuthErrorMessage(error, 'Não foi possível carregar os cursos.'))
    })
    return () => { active = false }
  }, [load, enabled, retry])

  async function reload() {
    const data = await load()
    setCourses(data.courses)
    setCategories(data.categories)
    setError('')
  }

  function retryLoad() {
    setError('')
    setCourses(null)
    setRetry((value) => value + 1)
  }

  async function createCourse(values: CourseFormValues) {
    const session = getAuthSession()
    if (!session) throw new Error('Sessão expirada.')
    const course = await courseService.create({ ...values, categoryId: Number(values.categoryId), instructorId: session.user.id })
    await reload()
    return course
  }

  return { courses, categories, error, reload, retryLoad, createCourse }
}
