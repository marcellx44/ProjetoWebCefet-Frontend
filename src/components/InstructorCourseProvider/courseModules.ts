import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import type { LessonFormValues } from '@/components/LessonForm/LessonForm'

export function insertModule(modules: readonly CourseModule[], module: CourseModule): readonly CourseModule[] {
  return [
    ...modules.map((existing) => existing.order >= module.order
      ? { ...existing, order: existing.order + 1 }
      : existing),
    module,
  ]
}

export function insertLesson(modules: readonly CourseModule[], values: LessonFormValues, lessonId: string): readonly CourseModule[] {
  if (!modules.some((module) => module.id === values.moduleId)) {
    throw new Error('Módulo não encontrado neste curso.')
  }

  return modules.map((module) => {
    if (module.id !== values.moduleId) return module

    const order = values.order ?? module.lessons.reduce((last, lesson) => Math.max(last, lesson.order), 0) + 1
    const lesson = { id: lessonId, title: values.title, content: values.content, type: values.type, order }

    return {
      ...module,
      lessons: [
        ...module.lessons.map((existing) => existing.order >= order
          ? { ...existing, order: existing.order + 1 }
          : existing),
        lesson,
      ],
    }
  })
}
