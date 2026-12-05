import { useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { CourseModules } from '@/components/CourseModules/CourseModules'
import { CourseAssessments } from '@/components/CourseAssessments/CourseAssessments'
import { CoursePublicationPanel } from '@/components/CoursePublicationPanel/CoursePublicationPanel'
import { CourseEditorHeader } from '@/components/CourseEditorHeader/CourseEditorHeader'
import { CourseDetails } from '@/components/CourseDetails/CourseDetails'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface EditarCursoProps {
  initialTab?: 'modules' | 'reviews'
  basePath?: string
}

export function EditarCurso({ initialTab = 'modules', basePath = '/instrutor/cursos' }: EditarCursoProps) {
  const { course, updateAssessment } = useOutletContext<InstructorCourseContext>()
  const location = useLocation()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [activeTab, setActiveTab] = useState<string>(initialTab)

  const coursePath = `${basePath}/${encodeURIComponent(String(course.id))}`

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-8">
      <CourseEditorHeader
        course={course}
        basePath={basePath}
        onSave={() => setMessage('Ainda não é possível salvar alterações neste curso. Nenhuma alteração foi salva.')}
      />

      <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{message}</p>

      <Tabs
        key={course.id}
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') setActiveTab(value)
        }}
      >
        <TabsList aria-label="Seções do curso">
          <TabsTrigger value="details">Detalhes</TabsTrigger>
          <TabsTrigger value="modules">Módulos e aulas</TabsTrigger>
          <TabsTrigger value="reviews">Avaliações</TabsTrigger>
          <TabsTrigger value="students">Alunos</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews">
          <CourseAssessments
            courseId={course.id}
            modules={course.modules}
            assessments={course.assessments}
            onSave={updateAssessment}
          />
        </TabsContent>

        {activeTab !== 'reviews' && (
          <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
            <div className="min-w-0 lg:col-span-2">
              <TabsContent value="details">
                <CourseDetails course={course} />
              </TabsContent>

              <TabsContent value="modules">
                <CourseModules
                  courseId={course.id}
                  modules={course.modules}
                  basePath={basePath}
                  allowLessonPreview
                  onAddModule={() => navigate(`${coursePath}/aulas/nova#novo-modulo`)}
                  onAddLesson={(module) => navigate(`${coursePath}/aulas/nova?moduleId=${encodeURIComponent(String(module.id))}`)}
                />
              </TabsContent>

              <TabsContent value="students">
                <Card>
                  <CardContent>
                    <p className="text-body-md text-muted-foreground">A lista de alunos deste curso estará disponível em breve.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>

            <CoursePublicationPanel
              key={course.id}
              courseId={course.id}
              status={course.status}
              requirements={{
                hasActiveModuleWithLesson: course.modules.some((module) => module.status === 'ACTIVE' && module.lessons.length > 0),
                isCategoryActive: course.isCategoryActive,
                isInstructorActive: course.isInstructorActive,
              }}
              onPublish={() => setMessage('A publicação de cursos ainda não está disponível. Nenhuma alteração foi salva.')}
              onUnpublish={() => setMessage('A despublicação de cursos ainda não está disponível. Nenhuma alteração foi salva.')}
              onDelete={() => navigate(`${coursePath}/excluir`, { state: { returnTo: location.pathname } })}
            />
          </div>
        )}
      </Tabs>
    </div>
  )
}
