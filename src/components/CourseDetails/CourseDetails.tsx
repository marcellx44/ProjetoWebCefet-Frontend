import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { Card, CardContent } from '@/components/ui/card'

interface CourseDetailsProps {
  course: Pick<InstructorCourseContext['course'], 'title' | 'description' | 'category' | 'level'>
}

export function CourseDetails({ course }: CourseDetailsProps) {
  const details = [
    { label: 'Título', value: course.title },
    { label: 'Descrição', value: course.description },
    { label: 'Categoria', value: course.category },
    { label: 'Nível', value: course.level },
  ]

  return (
    <Card>
      <CardContent>
        <dl className="space-y-4">
          {details.map((detail) => (
            <div key={detail.label} className="space-y-1">
              <dt className="text-label-md text-foreground">{detail.label}</dt>
              <dd className="wrap-break-word text-body-md text-muted-foreground">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
