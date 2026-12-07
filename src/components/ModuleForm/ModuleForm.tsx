import { useId, useState, type SubmitEvent } from 'react'
import { CircleAlert, CircleCheck, LoaderCircle, Plus } from 'lucide-react'
import type { CourseModule } from '@/types/course'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { getAuthErrorMessage } from '@/lib/authError'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type ModuleFormValues = Pick<CourseModule, 'title' | 'description' | 'order' | 'status'>

interface ModuleFormProps {
  mode?: 'create' | 'edit'
  moduleId?: number | string
  courseId: number | string
  defaultValues?: Partial<ModuleFormValues>
  onSubmit: (values: ModuleFormValues) => void | Promise<void>
}

type FieldErrors = Partial<Record<keyof ModuleFormValues, string>>
type SubmissionStatus = 'idle' | 'success' | 'error'

const statuses: readonly ModuleFormValues['status'][] = ['ACTIVE', 'INACTIVE']

export function ModuleForm({ mode = 'create', moduleId, courseId, defaultValues, onSubmit }: ModuleFormProps) {
  const id = useId()
  const isEditing = mode === 'edit'
  const [title, setTitle] = useState(defaultValues?.title ?? '')
  const [description, setDescription] = useState(defaultValues?.description ?? '')
  const [order, setOrder] = useState(defaultValues?.order?.toString() ?? '')
  const [status, setStatus] = useState<ModuleFormValues['status']>(defaultValues?.status ?? 'ACTIVE')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle')
  const [submissionError, setSubmissionError] = useState('')

  function clearFieldError(field: keyof ModuleFormValues) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setSubmissionStatus('idle')
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const errors: FieldErrors = {}
    const parsedOrder = Number(order)

    if (!title.trim()) errors.title = 'O título é obrigatório.'
    else if (title.trim().length > 200) errors.title = 'Use no máximo 200 caracteres.'
    if (!description.trim()) errors.description = 'A descrição é obrigatória.'
    else if (description.trim().length > 300) errors.description = 'Use no máximo 300 caracteres.'
    if (!order.trim()) errors.order = 'A ordem é obrigatória.'
    else if (!Number.isSafeInteger(parsedOrder) || parsedOrder < 1) {
      errors.order = 'Informe um número inteiro maior que zero.'
    }
    if (!statuses.includes(status)) errors.status = 'Selecione um status válido.'

    setFieldErrors(errors)
    setSubmissionStatus('idle')

    const firstInvalidField = Object.keys(errors)[0]
    if (firstInvalidField) {
      document.getElementById(`${id}-${firstInvalidField}`)?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), order: parsedOrder, status })
      if (!isEditing) {
        setTitle('')
        setDescription('')
        setOrder('')
        setStatus('ACTIVE')
      }
      setSubmissionStatus('success')
    } catch (error) {
      setSubmissionError(getAuthErrorMessage(error, 'Não foi possível salvar o módulo.'))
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
            {isEditing ? '// Editar módulo' : '// Novo módulo'}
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
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? `${id}-title-error` : undefined}
            />
            {fieldErrors.title && (
              <p id={`${id}-title-error`} className="text-body-sm text-destructive-text">{fieldErrors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor={`${id}-description`} className="block text-label-md">Descrição</label>
            <Textarea id={`${id}-description`} name="description" value={description} required maxLength={300}
              disabled={isSubmitting} aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={fieldErrors.description ? `${id}-description-error` : undefined}
              onChange={(event) => { setDescription(event.target.value); clearFieldError('description') }} />
            {fieldErrors.description && <p id={`${id}-description-error`} className="text-body-sm text-destructive-text">{fieldErrors.description}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor={`${id}-order`} className="block text-label-md">Ordem</label>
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
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.order)}
              aria-describedby={fieldErrors.order ? `${id}-order-error` : undefined}
            />
            {fieldErrors.order && (
              <p id={`${id}-order-error`} className="text-body-sm text-destructive-text">{fieldErrors.order}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor={`${id}-status`} className="block text-label-md">Status</label>
            <Select<ModuleFormValues['status']>
              name="status"
              value={status}
              onValueChange={(value) => {
                if (value !== null) setStatus(value)
                clearFieldError('status')
              }}
              required
              disabled={isSubmitting}
            >
              <SelectTrigger
                id={`${id}-status`}
                aria-invalid={Boolean(fieldErrors.status)}
                aria-describedby={`${id}-status-hint${fieldErrors.status ? ` ${id}-status-error` : ''}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
            <p id={`${id}-status-hint`} className="text-body-sm text-muted-foreground">ACTIVE · INACTIVE</p>
            {fieldErrors.status && (
              <p id={`${id}-status-error`} className="text-body-sm text-destructive-text">{fieldErrors.status}</p>
            )}
          </div>

          <div className="grid">
            <Button type="submit" variant="outline" size="lg" disabled={isSubmitting}>
              {isSubmitting
                ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                : !isEditing && <Plus aria-hidden="true" />}
              {isSubmitting
                ? (isEditing ? 'Salvando...' : 'Criando...')
                : (isEditing ? 'Salvar módulo' : 'Criar módulo')}
            </Button>
          </div>

          <p className="break-all font-mono text-mono-label text-muted-foreground">
            {isEditing
              ? `PATCH /modules/${moduleId ?? ':id'}`
              : `POST /modules?courseId=${encodeURIComponent(String(courseId))}`}
          </p>

          {submissionStatus === 'success' && (
            <p role="status" className="flex items-start gap-2 text-body-sm text-success-text">
              <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
              {isEditing ? 'Módulo salvo com sucesso.' : 'Módulo criado com sucesso.'}
            </p>
          )}

          {submissionStatus === 'error' && (
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>{isEditing ? 'Não foi possível salvar o módulo' : 'Não foi possível criar o módulo'}</AlertTitle>
              <AlertDescription>{submissionError}</AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
