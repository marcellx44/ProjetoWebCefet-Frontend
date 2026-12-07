import { useId, useState, type SubmitEvent } from 'react'
import { Check, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import type { CourseLessonType } from '@/components/CourseLessonItem/CourseLessonItem'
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
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { getYoutubeVideoId } from '@/lib/youtube'
import { getAuthErrorMessage } from '@/lib/authError'

export type LessonFormModule = Pick<CourseModule, 'id' | 'title' | 'order'>

export interface LessonFormValues {
  moduleId: LessonFormModule['id']
  title: string
  content: string
  type: CourseLessonType
  order?: number
}

interface LessonFormProps {
  mode?: 'create' | 'edit'
  lessonId?: number | string
  modules: readonly LessonFormModule[]
  defaultValues?: Partial<LessonFormValues>
  selectedModuleId?: LessonFormModule['id'] | null
  onModuleChange?: (moduleId: LessonFormModule['id'] | null) => void
  onSubmit: (values: LessonFormValues) => void | Promise<void>
  onCancel: () => void
}

type FieldErrors = Partial<Record<keyof LessonFormValues, string>>
type SubmissionStatus = 'idle' | 'success' | 'error'

const lessonTypes: readonly CourseLessonType[] = ['VIDEO', 'ARTICLE', 'QUIZ']

export function LessonForm({ mode = 'create', lessonId, modules, defaultValues, selectedModuleId, onModuleChange, onSubmit, onCancel }: LessonFormProps) {
  const id = useId()
  const isEditing = mode === 'edit'
  const [internalModuleId, setInternalModuleId] = useState<LessonFormModule['id'] | null>(defaultValues?.moduleId ?? null)
  const moduleId = selectedModuleId === undefined ? internalModuleId : selectedModuleId
  const [lessonType, setLessonType] = useState<CourseLessonType>(defaultValues?.type ?? 'VIDEO')
  const [title, setTitle] = useState(defaultValues?.title ?? '')
  const [content, setContent] = useState(defaultValues?.content ?? '')
  const [order, setOrder] = useState(defaultValues?.order?.toString() ?? '')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle')
  const [submissionError, setSubmissionError] = useState('')
  const moduleOptions = [...modules].sort((first, second) => first.order - second.order)
  const moduleError = modules.some((module) => module.id === moduleId) ? undefined : fieldErrors.moduleId

  function clearFieldError(field: keyof LessonFormValues) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setSubmissionStatus('idle')
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const errors: FieldErrors = {}
    const selectedModule = modules.find((module) => module.id === moduleId)
    const parsedOrder = order.trim() === '' ? undefined : Number(order)

    if (!selectedModule) errors.moduleId = 'Selecione um módulo disponível.'
    if (!lessonTypes.includes(lessonType)) errors.type = 'Selecione um tipo válido.'
    if (!title.trim()) errors.title = 'O título é obrigatório.'
    if (!content.trim()) errors.content = 'O conteúdo é obrigatório.'
    else if (lessonType === 'VIDEO' && !getYoutubeVideoId(content)) {
      errors.content = 'Informe uma URL válida do YouTube (watch, youtu.be ou embed).'
    }
    if (parsedOrder !== undefined && (!Number.isSafeInteger(parsedOrder) || parsedOrder < 1)) {
      errors.order = 'Informe um número inteiro maior que zero.'
    }

    setFieldErrors(errors)
    setSubmissionStatus('idle')

    const firstInvalidField = Object.keys(errors)[0]
    if (firstInvalidField || !selectedModule) {
      if (firstInvalidField) document.getElementById(`${id}-${firstInvalidField}`)?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        moduleId: selectedModule.id,
        title: title.trim(),
        content: content.trim(),
        type: lessonType,
        ...(parsedOrder === undefined ? {} : { order: parsedOrder }),
      })
      setSubmissionStatus('success')
    } catch (error) {
      setSubmissionError(getAuthErrorMessage(error, 'Não foi possível salvar a aula.'))
      setSubmissionStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <Card>
        <CardContent>
          <form aria-label={isEditing ? 'Editar aula' : 'Criar aula'} aria-busy={isSubmitting} noValidate onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor={`${id}-moduleId`} className="block text-label-md">Módulo</label>
                <Select<LessonFormModule['id']>
                  name="moduleId"
                  value={moduleId}
                  items={moduleOptions.map((module) => ({
                    value: module.id,
                    label: `${String(module.order).padStart(2, '0')} · ${module.title}`,
                  }))}
                  onValueChange={(value) => {
                    setInternalModuleId(value)
                    onModuleChange?.(value)
                    clearFieldError('moduleId')
                  }}
                  required
                  disabled={isSubmitting || modules.length === 0}
                >
                  <SelectTrigger
                    id={`${id}-moduleId`}
                    aria-invalid={Boolean(moduleError)}
                    aria-describedby={[
                      modules.length === 0 ? `${id}-module-hint` : '',
                      moduleError ? `${id}-module-error` : '',
                    ].filter(Boolean).join(' ') || undefined}
                  >
                    <SelectValue placeholder="Selecione um módulo" />
                  </SelectTrigger>
                  <SelectContent>
                    {moduleOptions.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {String(module.order).padStart(2, '0')} · {module.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {modules.length === 0 && (
                  <p id={`${id}-module-hint`} className="text-body-sm text-muted-foreground">
                    {isEditing ? 'Nenhum módulo disponível para esta aula.' : 'Crie um módulo para adicionar a aula.'}
                  </p>
                )}
                {moduleError && (
                  <p id={`${id}-module-error`} className="text-body-sm text-destructive-text">{moduleError}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor={`${id}-type`} className="block text-label-md">Tipo</label>
                <Select<CourseLessonType>
                  name="type"
                  value={lessonType}
                  onValueChange={(value) => {
                    if (value !== null) setLessonType(value)
                    clearFieldError('type')
                  }}
                  required
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id={`${id}-type`}
                    aria-invalid={Boolean(fieldErrors.type)}
                    aria-describedby={`${id}-type-hint${fieldErrors.type ? ` ${id}-type-error` : ''}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {lessonTypes.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                  </SelectContent>
                </Select>
                <p id={`${id}-type-hint`} className="text-body-sm text-muted-foreground">VIDEO · ARTICLE · QUIZ</p>
                {fieldErrors.type && (
                  <p id={`${id}-type-error`} className="text-body-sm text-destructive-text">{fieldErrors.type}</p>
                )}
              </div>
            </div>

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
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={`${id}-title-hint${fieldErrors.title ? ` ${id}-title-error` : ''}`}
              />
              <p id={`${id}-title-hint`} className="text-body-sm text-muted-foreground">Obrigatório</p>
              {fieldErrors.title && (
                <p id={`${id}-title-error`} className="text-body-sm text-destructive-text">{fieldErrors.title}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor={`${id}-content`} className="block text-label-md">
                {lessonType === 'VIDEO' ? 'URL do vídeo no YouTube' : 'Conteúdo'}
              </label>
              <Textarea
                id={`${id}-content`}
                name="content"
                value={content}
                placeholder={lessonType === 'VIDEO' ? 'https://www.youtube.com/watch?v=…' : undefined}
                onChange={(event) => {
                  setContent(event.target.value)
                  clearFieldError('content')
                }}
                required
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.content)}
                aria-describedby={fieldErrors.content ? `${id}-content-error` : undefined}
              />
              {lessonType === 'VIDEO' && (
                <p className="text-body-sm text-muted-foreground">
                  Aceita links youtube.com/watch, youtu.be e youtube.com/embed.
                </p>
              )}
              {fieldErrors.content && (
                <p id={`${id}-content-error`} className="text-body-sm text-destructive-text">{fieldErrors.content}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor={`${id}-order`} className="block text-label-md">Ordem (opcional)</label>
              <Input
                id={`${id}-order`}
                name="order"
                type="number"
                min={1}
                step={1}
                value={order}
                onChange={(event) => {
                  setOrder(event.target.value)
                  clearFieldError('order')
                }}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.order)}
                aria-describedby={`${id}-order-hint${fieldErrors.order ? ` ${id}-order-error` : ''}`}
              />
              <p id={`${id}-order-hint`} className="text-body-sm text-muted-foreground">
                {isEditing ? 'Posição da aula no módulo.' : 'Posição da aula no módulo. Sem ordem informada, ela entra no final.'}
              </p>
              {fieldErrors.order && (
                <p id={`${id}-order-error`} className="text-body-sm text-destructive-text">{fieldErrors.order}</p>
              )}
            </div>

            <Separator />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="wrap-break-word font-mono text-mono-label text-muted-foreground">
                {isEditing
                  ? `PATCH /lessons/${lessonId ?? ':id'} { title, content, type, order }`
                  : 'POST /lessons { moduleId, title, content, type, order }'}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="ghost" size="lg" disabled={isSubmitting} onClick={onCancel}>
                  Cancelar
                </Button>
                <Button type="submit" size="lg" disabled={isSubmitting || modules.length === 0}>
                  {isSubmitting
                    ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                    : <Check aria-hidden="true" />}
                  {isSubmitting
                    ? (isEditing ? 'Salvando...' : 'Criando...')
                    : (isEditing ? 'Salvar aula' : 'Criar aula')}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {isEditing && submissionStatus === 'success' && (
        <p role="status" className="flex items-start gap-2 text-body-sm text-success-text">
          <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
          Aula salva com sucesso.
        </p>
      )}

      {submissionStatus === 'error' && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>{isEditing ? 'Não foi possível salvar a aula' : 'Não foi possível criar a aula'}</AlertTitle>
          <AlertDescription>{submissionError}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
