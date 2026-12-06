import { useCallback, useEffect, useState } from 'react'
import { mapInstructorCourse } from '@/data/courseMapper'
import { getAuthErrorMessage } from '@/lib/authError'
import { courseService, type CoursePayload } from '@/services/courseService'
import { moduleService } from '@/services/moduleService'
import { lessonService } from '@/services/lessonService'
import { assessmentService } from '@/services/assessmentService'
import { userService } from '@/services/userService'
import type { CourseCategory } from '@/types/course'
import type { InstructorCourse } from '@/types/instructorCourse'
import type { Assessment, AssessmentFormValues } from '@/types/assessment'
import type { LessonFormValues } from '@/components/LessonForm/LessonForm'
import type { ModuleFormValues } from '@/components/ModuleForm/ModuleForm'

export function useInstructorCourse(id: number, categories: CourseCategory[], refreshCourses: () => Promise<void>) {
  const [loaded, setLoaded] = useState<{ id: number; course: InstructorCourse } | null>(null)
  const [failure, setFailure] = useState<{ id: number; message: string } | null>(null)
  const [retry, setRetry] = useState(0)
  const validId = Number.isSafeInteger(id) && id > 0

  const load = useCallback(async () => {
    const [row, modules, assessments] = await Promise.all([
      courseService.getById(id, ''), courseService.listModules(id, ''), assessmentService.listByCourse(id, ''),
    ])
    const [lessonPages, instructor] = await Promise.all([
      Promise.all(modules.map((module) => lessonService.listByModule(module.id))),
      userService.getById(row.instructorId),
    ])
    return mapInstructorCourse(row, categories, modules, lessonPages.flat(), assessments, instructor.status === 'ACTIVE')
  }, [id, categories])

  useEffect(() => {
    if (!validId) return
    let active = true
    load().then((course) => {
      if (!active) return
      setLoaded({ id, course })
      setFailure(null)
    }).catch((error) => {
      if (active) setFailure({ id, message: getAuthErrorMessage(error, 'Não foi possível carregar o curso.') })
    })
    return () => { active = false }
  }, [id, validId, load, retry])

  async function reload() {
    const course = await load()
    setLoaded({ id, course })
    setFailure(null)
  }

  function retryLoad() {
    setLoaded(null)
    setFailure(null)
    setRetry((value) => value + 1)
  }

  async function updateCourse(values: Partial<CoursePayload>) {
    await courseService.update(id, values)
    await refreshCourses()
    await reload()
  }

  async function createModule(values: ModuleFormValues) {
    const module = await moduleService.create(id, values)
    await reload()
    return module
  }

  async function updateModule(moduleId: number | string, values: ModuleFormValues) {
    await moduleService.update(Number(moduleId), values)
    await reload()
  }

  async function createLesson(values: LessonFormValues) {
    await lessonService.create({ ...values, moduleId: Number(values.moduleId) }, '')
    await reload()
  }

  async function updateLesson(lessonId: number | string, values: LessonFormValues) {
    await lessonService.update(Number(lessonId), { ...values, moduleId: Number(values.moduleId) }, '')
    await reload()
  }

  async function updateAssessment(assessmentId: Assessment['id'], values: AssessmentFormValues) {
    await assessmentService.update(Number(assessmentId), {
      ...values, moduleId: values.type === 'FINAL' ? null : Number(values.moduleId),
    }, '')
    await reload()
  }

  async function publish() {
    await courseService.publish(id)
    await refreshCourses()
    await reload()
  }

  async function unpublish() {
    await courseService.unpublish(id)
    await refreshCourses()
    await reload()
  }

  async function removeCourse() {
    await courseService.delete(id)
    await refreshCourses()
  }

  const course = loaded?.id === id ? loaded.course : null
  const error = !validId ? 'Identificador de curso inválido.' : failure?.id === id ? failure.message : ''
  return { course, error, retryLoad, updateCourse, createModule, updateModule, createLesson, updateLesson, updateAssessment, publish, unpublish, removeCourse }
}
