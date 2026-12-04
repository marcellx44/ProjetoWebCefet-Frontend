import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router'
import { CourseCard } from '@/components/CourseCard/CourseCard'
import { CourseFilters, type CourseFilterValues } from '@/components/CourseFilters/CourseFilters'
import type { InstructorCoursesContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { PageHeader } from '@/components/PageHeader/PageHeader'

export function CursosAdmin() {
  const navigate = useNavigate()
  const { courses } = useOutletContext<InstructorCoursesContext>()
  const [filters, setFilters] = useState<CourseFilterValues>({ category: 'all', level: 'all' })

  const categories = useMemo(() => [
    { value: 'all', label: 'todas' },
    ...Array.from(new Set(courses.map((course) => course.category))).sort().map((category) => ({
      value: category.toLowerCase(),
      label: category,
    })),
  ], [courses])

  const visibleCourses = useMemo(() => courses.filter((course) => {
    const matchesCategory = filters.category === 'all' || course.category.toLowerCase() === filters.category
    const matchesLevel = filters.level === 'all' || course.level.toLowerCase() === filters.level
    return matchesCategory && matchesLevel
  }), [courses, filters])

  return (
    <div className="flex flex-col gap-5 pb-8">
      <PageHeader
        rota="// ADMINISTRADOR · CURSOS"
        titulo="Meus cursos"
        descricao="Todos os cursos cadastrados, independentemente do instrutor responsável."
      />

      <CourseFilters categories={categories} onFilter={setFilters} />

      {visibleCourses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEdit={(selectedCourse) => navigate(`/admin/cursos/${encodeURIComponent(String(selectedCourse.id))}/editar`)}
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
