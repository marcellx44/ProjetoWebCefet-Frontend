import { useState, type Dispatch, type SetStateAction } from 'react'
import { Link, Outlet, useOutletContext, useParams } from 'react-router'
import type { CourseCardData } from '@/components/CourseCard/CourseCard'
import type { CourseLevel } from '@/components/CourseForm/CourseForm'
import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import type { LessonFormValues } from '@/components/LessonForm/LessonForm'
import type { ModuleFormValues } from '@/components/ModuleForm/ModuleForm'
import { Button } from '@/components/ui/button'
import type { Assessment, AssessmentFormValues } from '@/types/assessment'
import {
  insertLesson,
  insertModule,
  updateLesson as updateCourseLesson,
  updateModule as updateCourseModule,
} from './courseModules'

export interface InstructorCourse extends CourseCardData {
  level: CourseLevel
  isCategoryActive: boolean
  isInstructorActive: boolean
  modules: readonly CourseModule[]
  assessments: readonly Assessment[]
}

export interface InstructorCourseContext {
  course: InstructorCourse
  createModule: (values: ModuleFormValues) => CourseModule
  createLesson: (values: LessonFormValues) => void
  updateModule: (moduleId: number | string, values: ModuleFormValues) => void
  updateLesson: (lessonId: number | string, values: LessonFormValues) => void
  updateAssessment: (assessmentId: Assessment['id'], values: AssessmentFormValues) => void
}

export interface InstructorCoursesContext {
  courses: readonly InstructorCourse[]
  setCourses: Dispatch<SetStateAction<readonly InstructorCourse[]>>
}

// Estado compartilhado de exemplo até a integração com os serviços da API.
const initialCourses: readonly InstructorCourse[] = [
  {
    id: 1,
    title: 'NestJS do Zero',
    category: 'Backend',
    description: 'APIs REST com NestJS, Knex e PostgreSQL.',
    level: 'INTERMEDIATE',
    status: 'PUBLISHED',
    isCategoryActive: true,
    isInstructorActive: true,
    assessments: [
      { id: 1, courseId: 1, moduleId: 1, title: 'Módulo 01 · Introdução', type: 'MODULE', minScoreToPass: 60, maxAttempts: 3 },
      { id: 2, courseId: 1, moduleId: 2, title: 'Módulo 02 · Knex', type: 'MODULE', minScoreToPass: 60, maxAttempts: 3 },
      { id: 3, courseId: 1, moduleId: null, title: 'Avaliação final', type: 'FINAL', minScoreToPass: 70, maxAttempts: 3 },
    ],
    modules: [
      {
        id: 1,
        title: 'Introdução ao NestJS',
        order: 1,
        status: 'ACTIVE',
        lessons: [
          { id: 1, title: 'O que é o NestJS', content: 'https://videos.exemplo.com/nestjs/introducao.mp4', order: 1, type: 'VIDEO' },
          { id: 2, title: 'Módulos e providers', content: 'Introdução aos módulos e providers do NestJS.', order: 2, type: 'ARTICLE' },
        ],
      },
      {
        id: 2,
        title: 'Banco de dados com Knex',
        order: 2,
        status: 'ACTIVE',
        lessons: [
          { id: 3, title: 'Migrations e seeds', content: 'https://videos.exemplo.com/nestjs/migrations.mp4', order: 3, type: 'VIDEO' },
          { id: 4, title: 'Query builder', content: 'https://videos.exemplo.com/nestjs/query-builder.mp4', order: 4, type: 'VIDEO' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Docker para Devs',
    category: 'DevOps',
    description: 'Containers, imagens e docker compose.',
    level: 'BEGINNER',
    status: 'PUBLISHED',
    isCategoryActive: true,
    isInstructorActive: true,
    assessments: [
      { id: 4, courseId: 2, moduleId: null, title: 'Avaliação final de Docker', type: 'FINAL', minScoreToPass: 70, maxAttempts: 3 },
    ],
    modules: [
      {
        id: 3,
        title: 'Introdução ao Docker',
        order: 1,
        status: 'ACTIVE',
        lessons: [
          { id: 5, title: 'Containers e imagens', content: 'https://videos.exemplo.com/docker/containers.mp4', order: 1, type: 'VIDEO' },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Microsserviços com Nest',
    category: 'Backend',
    description: 'Comunicação entre serviços com NestJS.',
    level: 'ADVANCED',
    status: 'DRAFT',
    isCategoryActive: true,
    isInstructorActive: true,
    assessments: [],
    modules: [],
  },
]

export function InstructorCoursesProvider() {
  const [courses, setCourses] = useState(initialCourses)
  const context: InstructorCoursesContext = { courses, setCourses }

  return <Outlet context={context} />
}

export function InstructorCourseProvider() {
  const { id } = useParams<{ id: string }>()
  const { courses, setCourses } = useOutletContext<InstructorCoursesContext>()
  const course = courses.find((item) => String(item.id) === id)

  if (!course) {
    return (
      <div className="space-y-4 pb-8">
        <h1 className="text-h1 text-foreground">Curso não encontrado</h1>
        <p className="text-body-md text-muted-foreground">Não encontramos um curso com esse identificador.</p>
        <Button type="button" render={<Link to="/instrutor/cursos" />}>Voltar para Meus cursos</Button>
      </div>
    )
  }

  const createModule = (values: ModuleFormValues): CourseModule => {
    const module: CourseModule = { ...values, id: crypto.randomUUID(), lessons: [] }

    setCourses((current) => current.map((item) => item.id !== course.id ? item : {
      ...item,
      modules: insertModule(item.modules, module),
    }))

    return module
  }

  const createLesson = (values: LessonFormValues) => {
    if (!course.modules.some((module) => module.id === values.moduleId)) {
      throw new Error('Módulo não encontrado neste curso.')
    }
    const lessonId = crypto.randomUUID()

    setCourses((current) => current.map((item) => item.id !== course.id ? item : {
      ...item,
      modules: insertLesson(item.modules, values, lessonId),
    }))
  }

  const updateModule = (moduleId: number | string, values: ModuleFormValues) => {
    if (!course.modules.some((module) => module.id === moduleId)) {
      throw new Error('Módulo não encontrado neste curso.')
    }

    setCourses((current) => current.map((item) => item.id !== course.id ? item : {
      ...item,
      modules: updateCourseModule(item.modules, moduleId, values),
    }))
  }

  const updateLesson = (lessonId: number | string, values: LessonFormValues) => {
    if (!course.modules.some((module) => module.lessons.some((lesson) => lesson.id === lessonId))) {
      throw new Error('Aula não encontrada neste curso.')
    }
    if (!course.modules.some((module) => module.id === values.moduleId)) {
      throw new Error('Módulo não encontrado neste curso.')
    }

    setCourses((current) => current.map((item) => item.id !== course.id ? item : {
      ...item,
      modules: updateCourseLesson(item.modules, lessonId, values),
    }))
  }

  const updateAssessment = (assessmentId: Assessment['id'], values: AssessmentFormValues) => {
    if (!course.assessments.some((assessment) => assessment.id === assessmentId)) {
      throw new Error('Avaliação não encontrada neste curso.')
    }
    if (values.type === 'MODULE' && !course.modules.some((module) => module.id === values.moduleId)) {
      throw new Error('Módulo não encontrado neste curso.')
    }

    setCourses((current) => current.map((item) => item.id !== course.id ? item : {
      ...item,
      assessments: item.assessments.map((assessment) => assessment.id !== assessmentId ? assessment : {
        ...assessment,
        ...values,
        moduleId: values.type === 'FINAL' ? null : values.moduleId,
      }),
    }))
  }

  const context: InstructorCourseContext = { course, createModule, createLesson, updateModule, updateLesson, updateAssessment }

  return <Outlet key={course.id} context={context} />
}
