import { useState, type Dispatch, type SetStateAction } from 'react'
import { Link, Outlet, useOutletContext, useParams } from 'react-router'
import type { CourseCardData } from '@/components/CourseCard/CourseCard'
import type { CourseLevel } from '@/components/CourseForm/CourseForm'
import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import type { LessonFormValues } from '@/components/LessonForm/LessonForm'
import type { ModuleFormValues } from '@/components/ModuleForm/ModuleForm'
import { Button } from '@/components/ui/button'
import { insertLesson, insertModule } from './courseModules'

interface InstructorCourse extends CourseCardData {
  level: CourseLevel
  isCategoryActive: boolean
  isInstructorActive: boolean
  modules: readonly CourseModule[]
}

export interface InstructorCourseContext {
  course: InstructorCourse
  createModule: (values: ModuleFormValues) => CourseModule
  createLesson: (values: LessonFormValues) => void
}

interface InstructorCoursesContext {
  courses: readonly InstructorCourse[]
  setCourses: Dispatch<SetStateAction<readonly InstructorCourse[]>>
}

// Estado compartilhado de exemplo até a integração com os serviços de cursos, módulos e aulas.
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
    modules: [
      {
        id: 1,
        title: 'Introdução ao NestJS',
        order: 1,
        status: 'ACTIVE',
        lessons: [
          { id: 1, title: 'O que é o NestJS', order: 1, type: 'VIDEO' },
          { id: 2, title: 'Módulos e providers', order: 2, type: 'ARTICLE' },
        ],
      },
      {
        id: 2,
        title: 'Banco de dados com Knex',
        order: 2,
        status: 'ACTIVE',
        lessons: [
          { id: 3, title: 'Migrations e seeds', order: 3, type: 'VIDEO' },
          { id: 4, title: 'Query builder', order: 4, type: 'VIDEO' },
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
    modules: [
      {
        id: 3,
        title: 'Introdução ao Docker',
        order: 1,
        status: 'ACTIVE',
        lessons: [
          { id: 5, title: 'Containers e imagens', order: 1, type: 'VIDEO' },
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

  const context: InstructorCourseContext = { course, createModule, createLesson }

  return <Outlet key={course.id} context={context} />
}
