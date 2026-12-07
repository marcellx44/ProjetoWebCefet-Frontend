import { useEffect, useState, type SubmitEvent } from 'react'
import { isAxiosError } from 'axios'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router'
import { Check, CircleAlert, CircleCheck, LoaderCircle, Plus } from 'lucide-react'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { QuestionEditor, type OptionDraft, type QuestionDraft } from '@/components/QuestionEditor/QuestionEditor'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { getAuthErrorMessage } from '@/lib/authError'
import { questionService } from '@/services/questionService'
import type { Question } from '@/types/question'

type Status = 'idle' | 'success' | 'error'

const novaAlternativa = (): OptionDraft => ({ key: crypto.randomUUID(), text: '', isCorrect: false })

const novaPergunta = (): QuestionDraft => ({
  key: crypto.randomUUID(),
  type: 'MULTIPLE_CHOICE',
  statement: '',
  options: [novaAlternativa(), novaAlternativa()],
})

const paraRascunhos = (perguntas: Question[]): QuestionDraft[] => {
  if (perguntas.length === 0) return [novaPergunta()]
  return perguntas.map((pergunta) => ({
      key: String(pergunta.id),
      id: pergunta.id,
      type: pergunta.type,
      correctAnswer: pergunta.correctAnswer,
      statement: pergunta.question,
      options: pergunta.options.map((option) => ({ key: String(option.id), text: option.description, isCorrect: option.isCorrect })),
    }))
}

const validar = (pergunta: QuestionDraft) => {
  if (!pergunta.statement.trim()) return 'Escreva o enunciado da pergunta.'
  if (pergunta.type === 'DISCURSIVE') return undefined
  if (pergunta.options.length < 2) return 'A pergunta precisa de pelo menos 2 alternativas.'
  if (pergunta.options.some((option) => !option.text.trim())) return 'Preencha o texto de todas as alternativas.'
  if (pergunta.options.filter((option) => option.isCorrect).length !== 1) return 'Marque exatamente uma alternativa correta.'
  return undefined
}

const statusDoErro = (erro: unknown) => isAxiosError(erro) ? erro.response?.status : undefined

export const PerguntasAvaliacao = () => {
  const { course } = useOutletContext<InstructorCourseContext>()
  const { assessmentId = '' } = useParams()
  const navigate = useNavigate()
  const assessment = course.assessments.find((item) => String(item.id) === assessmentId)
  const tituloAvaliacao = assessment?.title ?? `Avaliação ${assessmentId}`
  const coursePath = `/instrutor/cursos/${encodeURIComponent(String(course.id))}`

  const [perguntas, setPerguntas] = useState<QuestionDraft[] | null>(null)
  const [idsCarregados, setIdsCarregados] = useState<number[]>([])
  const [erros, setErros] = useState<Record<string, string | undefined>>({})
  const [erroCarregar, setErroCarregar] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [erroSalvar, setErroSalvar] = useState('')

  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const lista = await questionService.list(assessmentId)
        if (ativo) {
          setPerguntas(paraRascunhos(lista))
          setIdsCarregados(lista.map((pergunta) => pergunta.id))
        }
      } catch (erro) {
        if (!ativo) return
        const codigo = statusDoErro(erro)
        if (codigo === 401) navigate('/login', { replace: true })
        else if (codigo === 403) navigate('/403', { replace: true })
        else setErroCarregar(getAuthErrorMessage(erro, 'Não foi possível carregar as perguntas.'))
      }
    }

    carregar()
    return () => {
      ativo = false
    }
  }, [assessmentId, navigate])

  const atualizarPergunta = (pergunta: QuestionDraft) => {
    setPerguntas((atual) => atual?.map((item) => item.key === pergunta.key ? pergunta : item) ?? atual)
    setErros((atual) => ({ ...atual, [pergunta.key]: undefined }))
    setStatus('idle')
  }

  const removerPergunta = (key: string) => {
    setPerguntas((atual) => atual?.filter((item) => item.key !== key) ?? atual)
    setStatus('idle')
  }

  const adicionarPergunta = () => {
    setPerguntas((atual) => [...(atual ?? []), novaPergunta()])
    setStatus('idle')
  }

  const salvar = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!perguntas || salvando) return

    const novosErros = Object.fromEntries(
      perguntas.map((pergunta) => [pergunta.key, validar(pergunta)]).filter(([, erro]) => erro),
    )
    setErros(novosErros)
    setStatus('idle')
    if (Object.keys(novosErros).length > 0) return

    setSalvando(true)
    setErroSalvar('')
    try {
      const atualizadas = [...perguntas]
      for (let index = 0; index < atualizadas.length; index += 1) {
        const pergunta = atualizadas[index]
        const payload = {
          question: pergunta.statement.trim(),
          type: pergunta.type ?? 'MULTIPLE_CHOICE',
          correctAnswer: pergunta.type === 'DISCURSIVE' ? pergunta.correctAnswer ?? null : null,
          options: pergunta.type === 'DISCURSIVE' ? [] : pergunta.options.map((option) => ({
            description: option.text.trim(),
            isCorrect: option.isCorrect,
          })),
        }
        const salva = pergunta.id === undefined
          ? await questionService.create(assessmentId, payload)
          : await questionService.update(assessmentId, pergunta.id, payload)
        atualizadas[index] = { ...pergunta, id: salva.id }
        setPerguntas([...atualizadas])
        setIdsCarregados((atuais) => atuais.includes(salva.id) ? atuais : [...atuais, salva.id])
      }

      const idsAtuais = new Set(atualizadas.flatMap((pergunta) => pergunta.id === undefined ? [] : [pergunta.id]))
      for (const id of idsCarregados) {
        if (!idsAtuais.has(id)) {
          await questionService.delete(assessmentId, id)
          setIdsCarregados((atuais) => atuais.filter((item) => item !== id))
        }
      }

      setIdsCarregados([...idsAtuais])
      setPerguntas(atualizadas.map((pergunta) => ({ ...pergunta, key: pergunta.id === undefined ? pergunta.key : String(pergunta.id) })))
      setStatus('success')
    } catch (erro) {
      const codigo = statusDoErro(erro)
      if (codigo === 401) navigate('/login', { replace: true })
      else if (codigo === 403) navigate('/403', { replace: true })
      else {
        setErroSalvar(getAuthErrorMessage(erro, 'Não foi possível salvar as perguntas. Tente novamente.'))
        setStatus('error')
      }
    } finally {
      setSalvando(false)
    }
  }

  const totalPerguntas = perguntas?.length ?? 0
  const totalAlternativas = perguntas?.reduce((soma, pergunta) => soma + pergunta.options.length, 0) ?? 0
  const valorDeCada = totalPerguntas > 0 ? (100 / totalPerguntas).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : '—'
  const quantidadeComErro = Object.values(erros).filter(Boolean).length

  const resumo = [
    ['perguntas', String(totalPerguntas)],
    ['alternativas', String(totalAlternativas)],
    ['valor de cada', totalPerguntas > 0 ? `${valorDeCada} pontos` : '—'],
    ['nota mínima', assessment ? String(assessment.minScoreToPass) : '—'],
    ['máx. tentativas', assessment ? String(assessment.maxAttempts) : '—'],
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
              <BreadcrumbLink render={<Link to={`${coursePath}/avaliacoes`} />}>Avaliações</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Perguntas</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · AVALIAÇÕES · PERGUNTAS"
          titulo={`Perguntas · ${tituloAvaliacao}`}
          descricao="Cadastre as perguntas e marque a alternativa correta de cada uma."
        />
      </div>

      {erroCarregar ? (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>Não foi possível carregar as perguntas</AlertTitle>
          <AlertDescription>{erroCarregar}</AlertDescription>
        </Alert>
      ) : perguntas === null ? (
        <p role="status" className="text-body-md text-muted-foreground">Carregando perguntas...</p>
      ) : (
        <form noValidate onSubmit={salvar} aria-busy={salvando} className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-4 lg:col-span-2">
            <p className="break-all font-mono text-mono-label text-muted-foreground">
              GET /assessments/{encodeURIComponent(assessmentId)}/questions · POST/PUT/DELETE por pergunta
            </p>

            {perguntas.map((pergunta, index) => (
              <QuestionEditor
                key={pergunta.key}
                question={pergunta}
                index={index}
                error={erros[pergunta.key]}
                disabled={salvando}
                canRemove={perguntas.length > 1}
                onChange={atualizarPergunta}
                onRemove={() => removerPergunta(pergunta.key)}
              />
            ))}

            <Button type="button" variant="outline" className="w-full" onClick={adicionarPergunta} disabled={salvando}>
              <Plus aria-hidden="true" />
              Adicionar pergunta
            </Button>
          </div>

          <aside aria-label="Resumo das perguntas" className="min-w-0 lg:sticky lg:top-6">
            <Card>
              <CardContent className="space-y-4">
                <h2 className="font-mono text-mono-label text-muted-foreground uppercase">// Resumo das perguntas</h2>

                <dl className="divide-y divide-border font-mono text-mono-sm">
                  {resumo.map(([rotulo, valor]) => (
                    <div key={rotulo} className="flex justify-between gap-4 py-2">
                      <dt className="text-muted-foreground">{rotulo}</dt>
                      <dd className="text-foreground">{valor}</dd>
                    </div>
                  ))}
                </dl>

                <Alert variant="warning">
                  <CircleAlert aria-hidden="true" />
                  <AlertTitle>Regras</AlertTitle>
                  <AlertDescription>Toda pergunta precisa de um enunciado. Múltipla escolha exige pelo menos 2 alternativas e exatamente 1 correta.</AlertDescription>
                </Alert>

                <div className="grid">
                  <Button type="submit" size="lg" disabled={salvando}>
                    {salvando
                      ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                      : <Check aria-hidden="true" />}
                    {salvando ? 'Salvando...' : 'Salvar perguntas'}
                  </Button>
                </div>

                <p className="break-all font-mono text-mono-label text-muted-foreground">
                  POST/PUT/DELETE /assessments/{encodeURIComponent(assessmentId)}/questions
                </p>

                {quantidadeComErro > 0 && (
                  <p role="alert" className="text-body-sm text-destructive-text">
                    {quantidadeComErro === 1 ? 'Corrija a pergunta marcada antes de salvar.' : `Corrija as ${quantidadeComErro} perguntas marcadas antes de salvar.`}
                  </p>
                )}
                {status === 'success' && (
                  <p role="status" className="flex items-start gap-2 text-body-sm text-success-text">
                    <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
                    Perguntas salvas com sucesso.
                  </p>
                )}
                {status === 'error' && (
                  <Alert variant="destructive">
                    <CircleAlert aria-hidden="true" />
                    <AlertTitle>Não foi possível salvar</AlertTitle>
                    <AlertDescription>{erroSalvar}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </aside>
        </form>
      )}
    </div>
  )
}
