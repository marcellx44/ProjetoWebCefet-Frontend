import type { Course, CourseCategory, CourseModule } from '@/types/course'
import type { Lesson } from '@/types/lesson'
import type { Assessment } from '@/types/assessment'
import type { InstructorCourse } from '@/types/instructorCourse'

export const mapInstructorCourses = (courses: Course[], categories: CourseCategory[]): InstructorCourse[] => {
  return courses.map((course) => mapInstructorCourse(course, categories))
}

export function mapInstructorCourse(
  course: Course,
  categories: CourseCategory[],
  modules: CourseModule[] = [],
  lessons: Lesson[] = [],
  assessments: Assessment[] = [],
  isInstructorActive = false,
): InstructorCourse {
  const category = categories.find((row) => row.id === course.categoryId)
  return {
    ...course,
    category: category?.name ?? `Categoria ${course.categoryId}`,
    status: course.isPublished ? 'PUBLISHED' : 'DRAFT',
    isCategoryActive: category?.status === 'ACTIVE',
    isInstructorActive,
    modules: [...modules].sort((a, b) => a.order - b.order).map((module) => ({
      ...module,
      lessons: lessons.filter((lesson) => lesson.moduleId === module.id).sort((a, b) => a.order - b.order),
    })),
    assessments,
  }
}
