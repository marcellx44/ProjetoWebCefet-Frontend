import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { Check } from 'lucide-react'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { CourseModules } from '@/components/CourseModules/CourseModules'
import { CoursePublicationPanel } from '@/components/CoursePublicationPanel/CoursePublicationPanel'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export function EditarCurso() {
  const { course } = useOutletContext<InstructorCourseContext>()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')

  const coursePath = `/instrutor/cursos/${encodeURIComponent(String(course.id))}`
  const statusLabel = course.status === 'PUBLISHED' ? 'publicado' : 'rascunho'
  const details = [
    { label: 'Título', value: course.title },
    { label: 'Descrição', value: course.description },
    { label: 'Categoria', value: course.category },
    { label: 'Nível', value: course.level },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-8">
      <div className="space-y-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/instrutor/cursos" />}>Meus cursos</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={`${coursePath}/editar`} />}>{course.title}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Editar</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota={`// INSTRUTOR · CURSOS · ${course.id}`}
          titulo={course.title}
          descricao={`${course.category} · ${course.level} · ${statusLabel}.`}
          acao={(
            <Button
              type="button"
              size="lg"
              onClick={() => setMessage('Ainda não é possível salvar alterações neste curso. Nenhuma alteração foi salva.')}
            >
              <Check aria-hidden="true" />
              Salvar
            </Button>
          )}
        />
      </div>

      <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{message}</p>

      <Tabs key={course.id} defaultValue="modules">
        <TabsList aria-label="Seções do curso">
          <TabsTrigger value="details">Detalhes</TabsTrigger>
          <TabsTrigger value="modules">Módulos e aulas</TabsTrigger>
          <TabsTrigger value="reviews">Avaliações</TabsTrigger>
          <TabsTrigger value="students">Alunos</TabsTrigger>
        </TabsList>

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <TabsContent value="details">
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
            </TabsContent>

            <TabsContent value="modules">
              <CourseModules
                courseId={course.id}
                modules={course.modules}
                onAddModule={() => navigate(`${coursePath}/aulas/nova#novo-modulo`)}
                onAddLesson={(module) => navigate(`${coursePath}/aulas/nova?moduleId=${encodeURIComponent(String(module.id))}`)}
              />
            </TabsContent>

            <TabsContent value="reviews">
              <Card>
                <CardContent>
                  <p className="text-body-md text-muted-foreground">As avaliações deste curso estarão disponíveis em breve.</p>
                </CardContent>
              </Card>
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
            onDelete={() => navigate(`${coursePath}/excluir`)}
          />
        </div>
      </Tabs>
    </div>
  )
}
