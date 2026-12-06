import type { Course, CourseModule } from './course'
import type { Lesson } from './lesson'
import type { Assessment } from './assessment'

export interface InstructorCourse extends Course {
  category: string
  status: 'DRAFT' | 'PUBLISHED'
  isCategoryActive: boolean
  isInstructorActive: boolean
  modules: (CourseModule & { lessons: Lesson[] })[]
  assessments: Assessment[]
}
