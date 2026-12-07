import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router'
import { Plus } from 'lucide-react'
import { CourseCard } from '@/components/CourseCard/CourseCard'
import {
  CourseFilters,
  type CourseFilterValues,
} from '@/components/CourseFilters/CourseFilters'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Button } from '@/components/ui/button'
import type { InstructorCoursesContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'

const levelOptions = [
  { value: 'all', label: 'todos' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

export function MeusCursos() {
  const navigate = useNavigate()
  const { courses, categories } = useOutletContext<InstructorCoursesContext>()
  const categoryOptions = [{ value: 'all', label: 'todas' }, ...categories.map((category) => ({ value: String(category.id), label: category.name }))]
  const [filters, setFilters] = useState<CourseFilterValues>({
    category: 'all',
    level: 'all',
  })

  const visibleCourses = useMemo(
    () => courses.filter((course) => {
      const matchesCategory = filters.category === 'all'
        || String(course.categoryId) === filters.category
      const matchesLevel = filters.level === 'all'
        || course.level.toLowerCase() === filters.level

      return matchesCategory && matchesLevel
    }),
    [courses, filters],
  )

  return (
    <div className="flex flex-col gap-5 pb-8">
      <PageHeader
        rota="// INSTRUTOR · CURSOS"
        titulo="Meus cursos"
        descricao="Cursos em que você é o instrutor. Rascunhos não aparecem para os alunos."
        acao={(
          <Button type="button" size="lg" onClick={() => navigate('/instrutor/cursos/novo')}>
            <Plus aria-hidden="true" />
            Novo curso
          </Button>
        )}
      />

      <CourseFilters
        categories={categoryOptions}
        levels={levelOptions}
        onFilter={setFilters}
      />

      {visibleCourses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEdit={(selectedCourse) => navigate(`/instrutor/cursos/${selectedCourse.id}/editar`)}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-border bg-card px-4 py-8 text-center text-body-md text-muted-foreground">
          Nenhum curso encontrado com esses filtros.
        </p>
      )}
    </div>
  )
}
