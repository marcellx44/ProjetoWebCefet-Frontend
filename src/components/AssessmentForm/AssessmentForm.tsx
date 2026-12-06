import { useId, useState, type SubmitEvent } from 'react'
import { Check, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { AssessmentFormValues, AssessmentType } from '@/types/assessment'
import { getAuthErrorMessage } from '@/lib/authError'

export type AssessmentFormModule = Pick<CourseModule, 'id' | 'title' | 'order'>

interface AssessmentFormProps {
  assessmentId: number | string
  modules: readonly AssessmentFormModule[]
  defaultValues?: Partial<AssessmentFormValues>
  onSubmit: (values: AssessmentFormValues) => void | Promise<void>
}

type FieldErrors = Partial<Record<keyof AssessmentFormValues, string>>
type SubmissionStatus = 'idle' | 'success' | 'error'

const assessmentTypes: readonly AssessmentType[] = ['MODULE', 'FINAL']

export function AssessmentForm({ assessmentId, modules, defaultValues, onSubmit }: AssessmentFormProps) {
  const id = useId()
  const [title, setTitle] = useState(defaultValues?.title ?? '')
  const [type, setType] = useState<AssessmentType>(defaultValues?.type ?? 'MODULE')
  const [moduleId, setModuleId] = useState<AssessmentFormValues['moduleId']>(defaultValues?.moduleId ?? null)
  const [minScore, setMinScore] = useState(defaultValues?.minScoreToPass?.toString() ?? '')
  const [maxAttempts, setMaxAttempts] = useState(defaultValues?.maxAttempts?.toString() ?? '3')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle')
  const [submissionError, setSubmissionError] = useState('')
  const isModule = type === 'MODULE'
  const moduleOptions = [...modules].sort((first, second) => first.order - second.order)

  function clearFieldError(field: keyof AssessmentFormValues) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setSubmissionStatus('idle')
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const errors: FieldErrors = {}
    const selectedModule = modules.find((module) => module.id === moduleId)
    const parsedScore = Number(minScore)
    const parsedAttempts = Number(maxAttempts)

    if (!title.trim()) errors.title = 'O título é obrigatório.'
    else if (title.trim().length > 300) errors.title = 'O título deve ter no máximo 300 caracteres.'
    if (!assessmentTypes.includes(type)) errors.type = 'Selecione um tipo válido.'
    if (isModule && !selectedModule) errors.moduleId = 'Selecione um módulo disponível neste curso.'
    if (!minScore.trim()) errors.minScoreToPass = 'A nota mínima é obrigatória.'
    else if (!Number.isFinite(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      errors.minScoreToPass = 'Informe uma nota entre 0 e 100.'
    }
    if (!maxAttempts.trim()) errors.maxAttempts = 'O máximo de tentativas é obrigatório.'
    else if (!Number.isSafeInteger(parsedAttempts) || parsedAttempts < 1) {
      errors.maxAttempts = 'Informe um número inteiro maior que zero.'
    }

    setFieldErrors(errors)
    setSubmissionStatus('idle')

    const firstInvalidField = Object.keys(errors)[0]
    if (firstInvalidField) {
      document.getElementById(`${id}-${firstInvalidField}`)?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        type,
        moduleId: isModule ? selectedModule!.id : null,
        minScoreToPass: parsedScore,
        maxAttempts: parsedAttempts,
      })
      setSubmissionStatus('success')
    } catch (error) {
      setSubmissionError(getAuthErrorMessage(error, 'Confira os dados e tente novamente.'))
      setSubmissionStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardContent>
        <form aria-labelledby={`${id}-heading`} aria-busy={isSubmitting} noValidate onSubmit={handleSubmit} className="space-y-4">
          <h2 id={`${id}-heading`} className="font-mono text-mono-label text-muted-foreground uppercase">
            // Editar avaliação
          </h2>

          <div className="space-y-2">
            <label htmlFor={`${id}-title`} className="block text-label-md">Título</label>
            <Input
              id={`${id}-title`}
              name="title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                clearFieldError('title')
              }}
              required
              maxLength={300}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? `${id}-title-error` : undefined}
            />
            {fieldErrors.title && <p id={`${id}-title-error`} className="text-body-sm text-destructive-text">{fieldErrors.title}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor={`${id}-type`} className="block text-label-md">Tipo</label>
            <Select<AssessmentType>
              name="type"
              value={type}
              onValueChange={(value) => {
                if (value === null) return
                setType(value)
                if (value === 'FINAL') setModuleId(null)
                clearFieldError('type')
                clearFieldError('moduleId')
              }}
              required
              disabled={isSubmitting}
            >
              <SelectTrigger id={`${id}-type`} aria-invalid={Boolean(fieldErrors.type)} aria-describedby={`${id}-type-hint${fieldErrors.type ? ` ${id}-type-error` : ''}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {assessmentTypes.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
              </SelectContent>
            </Select>
            <p id={`${id}-type-hint`} className="text-body-sm text-muted-foreground">MODULE exige módulo · FINAL não</p>
            {fieldErrors.type && <p id={`${id}-type-error`} className="text-body-sm text-destructive-text">{fieldErrors.type}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor={`${id}-moduleId`} className="block text-label-md">Módulo</label>
            <Select<AssessmentFormValues['moduleId']>
              name="moduleId"
              value={isModule ? moduleId : null}
              items={moduleOptions.map((module) => ({ value: module.id, label: `${String(module.order).padStart(2, '0')} · ${module.title}` }))}
              onValueChange={(value) => {
                setModuleId(value)
                clearFieldError('moduleId')
              }}
              required={isModule}
              disabled={isSubmitting || !isModule || modules.length === 0}
            >
              <SelectTrigger id={`${id}-moduleId`} aria-invalid={Boolean(fieldErrors.moduleId)} aria-describedby={`${id}-module-hint${fieldErrors.moduleId ? ` ${id}-module-error` : ''}`}>
                <SelectValue placeholder={isModule ? 'Selecione um módulo' : 'Não se aplica'} />
              </SelectTrigger>
              <SelectContent>
                {moduleOptions.map((module) => (
                  <SelectItem key={module.id} value={module.id}>{String(module.order).padStart(2, '0')} · {module.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p id={`${id}-module-hint`} className="text-body-sm text-muted-foreground">
              {!isModule ? 'A avaliação final pertence ao curso inteiro.' : modules.length === 0 ? 'Nenhum módulo disponível neste curso.' : 'Selecione o módulo da avaliação.'}
            </p>
            {fieldErrors.moduleId && <p id={`${id}-module-error`} className="text-body-sm text-destructive-text">{fieldErrors.moduleId}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor={`${id}-minScoreToPass`} className="block text-label-md">Nota mínima</label>
              <Input
                id={`${id}-minScoreToPass`}
                name="minScoreToPass"
                type="number"
                min={0}
                max={100}
                step="any"
                value={minScore}
                onChange={(event) => {
                  setMinScore(event.target.value)
                  clearFieldError('minScoreToPass')
                }}
                required
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.minScoreToPass)}
                aria-describedby={`${id}-score-hint${fieldErrors.minScoreToPass ? ` ${id}-score-error` : ''}`}
              />
              <p id={`${id}-score-hint`} className="text-body-sm text-muted-foreground">0 a 100</p>
              {fieldErrors.minScoreToPass && <p id={`${id}-score-error`} className="text-body-sm text-destructive-text">{fieldErrors.minScoreToPass}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor={`${id}-maxAttempts`} className="block text-label-md">Máx. tentativas</label>
              <Input
                id={`${id}-maxAttempts`}
                name="maxAttempts"
                type="number"
                min={1}
                step={1}
                value={maxAttempts}
                onChange={(event) => {
                  setMaxAttempts(event.target.value)
                  clearFieldError('maxAttempts')
                }}
                required
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.maxAttempts)}
                aria-describedby={`${id}-attempts-hint${fieldErrors.maxAttempts ? ` ${id}-attempts-error` : ''}`}
              />
              <p id={`${id}-attempts-hint`} className="text-body-sm text-muted-foreground">Padrão: 3</p>
              {fieldErrors.maxAttempts && <p id={`${id}-attempts-error`} className="text-body-sm text-destructive-text">{fieldErrors.maxAttempts}</p>}
            </div>
          </div>

          <div className="grid">
            <Button type="submit" size="lg" disabled={isSubmitting || (isModule && modules.length === 0)}>
              {isSubmitting
                ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                : <Check aria-hidden="true" />}
              {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </div>

          <p className="break-all font-mono text-mono-label text-muted-foreground">PATCH /assessments/{encodeURIComponent(String(assessmentId))}</p>

          {submissionStatus === 'success' && (
            <p role="status" className="flex items-start gap-2 text-body-sm text-success-text">
              <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
              Avaliação salva com sucesso.
            </p>
          )}
          {submissionStatus === 'error' && (
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>Não foi possível salvar a avaliação</AlertTitle>
              <AlertDescription>{submissionError}</AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
