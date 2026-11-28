import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CourseForm, type CourseFormCategory } from '@/components/CourseForm/CourseForm'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

// Dados de exemplo até a integração com o serviço de categorias.
const categories: readonly CourseFormCategory[] = [
  { id: 'backend', name: 'Backend', isActive: true },
  { id: 'devops', name: 'DevOps', isActive: true },
]

export function CriarCurso() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')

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
              <BreadcrumbLink render={<Link to="/instrutor/cursos" />}>Cursos</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Novo</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · CURSOS · NOVO"
          titulo="Criar curso"
          descricao="O curso é criado como rascunho e você fica como instrutor."
        />
      </div>

      <CourseForm
        categories={categories}
        onCancel={() => navigate('/instrutor/cursos')}
        onSubmit={() => setMessage('O cadastro de cursos ainda não está disponível. Nenhum curso foi salvo.')}
      />

      <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{message}</p>
    </div>
  )
}
