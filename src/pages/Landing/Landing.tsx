import { ArrowRight, Award, GraduationCap, Play, Shield, User, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Navbar } from '@/components/Navbar/Navbar'
import Footer from '@/components/ui/footer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

interface Step {
  icon: LucideIcon
  title: string
  description: string
  endpoint: string
}

interface Role {
  icon: LucideIcon
  title: string
  badge: string
  items: string[]
}

const codeLines: { key?: string; value?: string; valueClass?: string; text?: string }[] = [
  { text: '{' },
  { key: 'studentName', value: '"Ana Souza"' },
  { key: 'courseTitle', value: '"NestJS do Zero"' },
  { key: 'issuedAt', value: '"2026-10-21T14:32:00Z"' },
  { key: 'status', value: '"VALID"', valueClass: 'text-highlight' },
  { text: '}' },
]

const steps: Step[] = [
  { icon: User, title: 'Crie sua conta', description: 'Cadastro com nome, e-mail e senha. Você entra como aluno.', endpoint: 'POST /auth/register' },
  { icon: GraduationCap, title: 'Seja matriculado', description: 'Um instrutor ou administrador matricula você no curso.', endpoint: 'POST /enrollments' },
  { icon: Play, title: 'Assista às aulas', description: 'Cada aula concluída atualiza o seu progresso no curso.', endpoint: 'PATCH /progress/:id' },
  { icon: Award, title: 'Avaliação e certificado', description: 'Aprovado na avaliação final e com 100% do curso, o admin emite o certificado.', endpoint: 'POST /certificates' },
]

const roles: Role[] = [
  {
    icon: User,
    title: 'Aluno',
    badge: 'STUDENT',
    items: ['Navega pelos cursos publicados', 'Assiste às aulas e marca progresso', 'Faz as tentativas das avaliações', 'Consulta os próprios certificados'],
  },
  {
    icon: GraduationCap,
    title: 'Instrutor',
    badge: 'INSTRUCTOR',
    items: ['Cria e edita os próprios cursos', 'Organiza módulos, aulas e avaliações', 'Publica quando o curso está pronto', 'Matricula e acompanha alunos'],
  },
  {
    icon: Shield,
    title: 'Administrador',
    badge: 'ADMIN',
    items: ['Gerencia usuários, perfis e permissões', 'Administra categorias e cursos', 'Gerencia todas as matrículas', 'Emite certificados'],
  },
]

const SectionTitle = ({ overline, title }: { overline: string; title: string }) => (
  <div className="flex flex-col gap-2">
    <p className="font-mono text-overline uppercase text-ring">{overline}</p>
    <h2 className="text-h1 text-foreground">{title}</h2>
  </div>
)

const CodeWindow = () => (
  <div className="w-full overflow-hidden rounded-xl border border-chart-3/20 bg-primary shadow-[0_24px_48px_-8px_rgb(0_13_26/0.4)] lg:w-130 lg:shrink-0">
    <div className="flex items-center gap-2 border-b border-chart-3/15 px-4 py-3">
      <span className="size-2.5 rounded-full bg-chart-3/30" />
      <span className="size-2.5 rounded-full bg-chart-3/30" />
      <span className="size-2.5 rounded-full bg-chart-3/30" />
      <p className="truncate font-mono text-mono-sm text-chart-3">GET /certificates/verify/:code</p>
      <Badge variant="success" className="ml-auto">
        <span className="size-1.5 rounded-full bg-current" />
        200 · público
      </Badge>
    </div>
    <div className="flex flex-col gap-1.5 overflow-x-auto px-5 pt-4.5 pb-5.5 font-mono text-mono-md whitespace-pre">
      {codeLines.map((line, index) => (
        <p key={index}>
          <span className="text-chart-2/50">{index + 1} </span>
          {line.text ? (
            <span className="text-primary-foreground">{line.text}</span>
          ) : (
            <>
              <span className="text-chart-3">{`  "${line.key}"`}</span>
              <span className="text-primary-foreground">: </span>
              <span className={line.valueClass ?? 'text-chart-2'}>{line.value}</span>
              {index < codeLines.length - 2 && <span className="text-primary-foreground">,</span>}
            </>
          )}
        </p>
      ))}
    </div>
  </div>
)

export const Landing = () => {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Navbar />

      <section className="flex flex-col items-center gap-16 bg-sidebar bg-[linear-gradient(to_right,rgb(153_207_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(153_207_255/0.06)_1px,transparent_1px)] bg-size-[40px_40px] px-4 py-16 md:px-16 md:py-24 lg:flex-row">
        <div className="flex flex-1 flex-col items-start gap-6">
          <p className="font-mono text-overline uppercase text-chart-3">// plataforma de cursos · projeto web cefet-rj</p>
          <h1 className="text-h1 text-primary-foreground md:text-display">
            Cursos organizados <br className="hidden sm:block" />
            em módulos e aulas, <br className="hidden sm:block" />
            com certificado.
          </h1>
          <p className="max-w-110 text-body-lg text-chart-3">
            Acompanhe seu progresso aula a aula, faça as avaliações dos módulos e a final, e valide seu certificado por código.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="highlight" nativeButton={false} render={<Link to="/cadastro" />}>
              <ArrowRight className="size-4.5" />
              Criar conta
            </Button>
            <Button variant="secondary" nativeButton={false} render={<Link to="/verificar-certificado" />}>
              <Award className="size-4.5" />
              Verificar certificado
            </Button>
          </div>
        </div>
        <CodeWindow />
      </section>

      <section className="flex flex-col gap-8 bg-chart-3/18 px-4 py-16 md:px-16 md:py-24">
        <SectionTitle overline="// como funciona" title="Da matrícula ao certificado" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Card key={step.title} className="gap-4 rounded-xl border border-border p-6 ring-0">
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-secondary p-2.5 text-secondary-foreground">
                  <step.icon className="size-5" />
                </div>
                <span className="font-mono text-mono-data text-input">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="text-h3 text-foreground">{step.title}</h3>
              <p className="text-body-md text-muted-foreground">{step.description}</p>
              <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-3">
                <span className="size-1.5 rounded-full bg-highlight" />
                <span className="font-mono text-mono-sm text-muted-foreground">{step.endpoint}</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-8 px-4 py-16 md:px-16 md:pb-24">
        <SectionTitle overline="// perfis de acesso" title="Cada perfil vê o que precisa" />
        <div className="grid gap-5 lg:grid-cols-3">
          {roles.map((role) => (
            <Card key={role.title} className="gap-3.5 rounded-xl border border-border p-6 ring-0">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-secondary p-2 text-secondary-foreground">
                  <role.icon className="size-4.5" />
                </div>
                <h3 className="text-h3 text-foreground">{role.title}</h3>
                <Badge variant="outline" className="ml-auto">{role.badge}</Badge>
              </div>
              <ul className="flex flex-col gap-3.5">
                {role.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="font-mono text-mono-md text-highlight">›</span>
                    <span className="text-body-md text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-6 bg-primary bg-[linear-gradient(to_right,rgb(153_207_255/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(153_207_255/0.08)_1px,transparent_1px)] bg-size-[40px_40px] px-4 py-14 md:flex-row md:items-center md:px-16">
        <div className="flex flex-col gap-2">
          <h2 className="text-h1 text-primary-foreground">Recebeu um certificado?</h2>
          <p className="font-mono text-mono-md text-chart-3">&gt; valide a autenticidade pelo código, sem precisar de login</p>
        </div>
        <Button variant="highlight" nativeButton={false} render={<Link to="/verificar-certificado" />}>
          <Award className="size-4.5" />
          Verificar certificado
        </Button>
      </section>

      <Footer />
    </div>
  )
}
