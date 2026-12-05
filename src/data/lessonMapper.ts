import type { Lesson, LessonListItemResponse } from '@/types/lesson'

export const mapLesson = (lessons: LessonListItemResponse[]): Lesson[] => {
  return lessons.map((lesson) => ({
    id: lesson.id,
    moduleId: lesson.module_id,
    order: lesson.order,
    title: lesson.title,
    content: lesson.content,
    type: lesson.type,
    createdAt: lesson.created_at,
    updatedAt: lesson.updated_at,
  }))
}
