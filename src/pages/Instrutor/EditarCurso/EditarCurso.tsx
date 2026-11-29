import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Check } from 'lucide-react'
import type { CourseCardData } from '@/components/CourseCard/CourseCard'
import type { CourseLevel } from '@/components/CourseForm/CourseForm'
import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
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

interface EditorCourse extends CourseCardData {
  level: CourseLevel
  isCategoryActive: boolean
  isInstructorActive: boolean
  modules: readonly CourseModule[]
}

// Dados de exemplo até a integração com os serviços de cursos, módulos e aulas.
const courses: readonly EditorCourse[] = [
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

export function EditarCurso() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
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
                onAddModule={() => navigate(`${coursePath}/modulos/novo`)}
                onAddLesson={(module) => navigate(`${coursePath}/modulos/${encodeURIComponent(String(module.id))}/aulas/nova`)}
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
