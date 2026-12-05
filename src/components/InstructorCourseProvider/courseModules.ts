import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import type { LessonFormValues } from '@/components/LessonForm/LessonForm'
import type { ModuleFormValues } from '@/components/ModuleForm/ModuleForm'

export function insertModule(modules: readonly CourseModule[], module: CourseModule): readonly CourseModule[] {
  return [
    ...modules.map((existing) => existing.order >= module.order
      ? { ...existing, order: existing.order + 1 }
      : existing),
    module,
  ]
}

export function insertLesson(modules: readonly CourseModule[], values: LessonFormValues, lessonId: number | string): readonly CourseModule[] {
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

export function updateModule(modules: readonly CourseModule[], moduleId: number | string, values: ModuleFormValues): readonly CourseModule[] {
  const module = modules.find((item) => item.id === moduleId)
  if (!module) throw new Error('Módulo não encontrado neste curso.')

  const remainingModules = modules
    .filter((item) => item.id !== moduleId)
    .map((item) => item.order > module.order ? { ...item, order: item.order - 1 } : item)

  return insertModule(remainingModules, { ...module, ...values })
}

export function updateLesson(modules: readonly CourseModule[], lessonId: number | string, values: LessonFormValues): readonly CourseModule[] {
  const sourceModule = modules.find((module) => module.lessons.some((lesson) => lesson.id === lessonId))
  const lesson = sourceModule?.lessons.find((item) => item.id === lessonId)
  if (!sourceModule || !lesson) throw new Error('Aula não encontrada neste curso.')

  const remainingModules = modules.map((module) => module.id !== sourceModule.id ? module : {
    ...module,
    lessons: module.lessons
      .filter((item) => item.id !== lessonId)
      .map((item) => item.order > lesson.order ? { ...item, order: item.order - 1 } : item),
  })

  return insertLesson(remainingModules, {
    ...values,
    order: values.order ?? (sourceModule.id === values.moduleId ? lesson.order : undefined),
  }, lessonId)
}
