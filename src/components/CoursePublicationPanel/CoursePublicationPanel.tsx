import { useId, useState } from 'react'
import { CircleCheck, CircleX, Eye, LoaderCircle, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getAuthErrorMessage } from '@/lib/authError'

export interface CoursePublicationRequirements {
  hasActiveModuleWithLesson: boolean
  isCategoryActive: boolean
  isInstructorActive: boolean
}

interface CoursePublicationPanelProps {
  courseId: number | string
  status: 'DRAFT' | 'PUBLISHED'
  requirements: CoursePublicationRequirements
  onPublish?: () => void | Promise<void>
  onUnpublish?: () => void | Promise<void>
  onDelete?: () => void | Promise<void>
}

type PublicationAction = 'publish' | 'unpublish' | 'delete'

export function CoursePublicationPanel({
  courseId,
  status,
  requirements,
  onPublish,
  onUnpublish,
  onDelete,
}: CoursePublicationPanelProps) {
  const id = useId()
  const [pendingAction, setPendingAction] = useState<PublicationAction | null>(null)
  const [error, setError] = useState('')
  const isPublished = status === 'PUBLISHED'
  const isBusy = pendingAction !== null
  const coursePath = `/courses/${encodeURIComponent(String(courseId))}`
  const publicationAction = isPublished ? 'unpublish' : 'publish'
  const publicationHandler = isPublished ? onUnpublish : onPublish
  const checklist = [
    { label: 'Módulo ativo com ao menos uma aula', met: requirements.hasActiveModuleWithLesson },
    { label: 'Categoria ativa', met: requirements.isCategoryActive },
    { label: 'Instrutor ativo', met: requirements.isInstructorActive },
  ]
  const canPublish = checklist.every((item) => item.met)

  async function handleAction(action: PublicationAction) {
    const handlers = { publish: onPublish, unpublish: onUnpublish, delete: onDelete }
    const handler = handlers[action]
    if (isBusy || !handler || (action === 'publish' && !canPublish)) return

    setError('')
    setPendingAction(action)
    try {
      await handler()
    } catch (error) {
      const messages: Record<PublicationAction, string> = {
        publish: 'Não foi possível publicar o curso. Tente novamente.',
        unpublish: 'Não foi possível despublicar o curso. Tente novamente.',
        delete: 'Não foi possível excluir o curso. Tente novamente.',
      }
      setError(getAuthErrorMessage(error, messages[action]))
    } finally {
      setPendingAction(null)
    }
  }

  return (
    <aside aria-labelledby={`${id}-title`} aria-busy={isBusy} className="min-w-0">
      <Card>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id={`${id}-title`} className="font-mono text-mono-label text-muted-foreground uppercase">
                // Publicação
              </h2>
              {isPublished ? (
                <Badge variant="success">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                  Publicado
                </Badge>
              ) : (
                <Badge variant="secondary">Rascunho</Badge>
              )}
            </div>

            <ul id={`${id}-requirements`} aria-label="Requisitos para publicar o curso" className="space-y-3">
              {checklist.map((item) => {
                const Icon = item.met ? CircleCheck : CircleX

                return (
                  <li key={item.label} className="flex items-start gap-2 text-body-sm text-foreground">
                    <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${item.met ? 'text-success' : 'text-destructive'}`} />
                    <span>
                      <span className="sr-only">{item.met ? 'Atendido: ' : 'Pendente: '}</span>
                      {item.label}
                    </span>
                  </li>
                )
              })}
            </ul>

            <p className="break-all font-mono text-mono-label text-muted-foreground">
              PATCH {coursePath}/{publicationAction}
            </p>
            <div className="grid">
              <Button
                type="button"
                variant={isPublished ? 'outline' : 'default'}
                size="lg"
                disabled={isBusy || !publicationHandler || (!isPublished && !canPublish)}
                aria-describedby={`${id}-requirements`}
                onClick={() => handleAction(publicationAction)}
              >
                {pendingAction === publicationAction
                  ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                  : <Eye aria-hidden="true" />}
                {pendingAction === publicationAction
                  ? (isPublished ? 'Despublicando...' : 'Publicando...')
                  : (isPublished ? 'Despublicar curso' : 'Publicar curso')}
              </Button>
            </div>

            <Separator />

            <section aria-labelledby={`${id}-danger-title`} className="space-y-3">
              <h3 id={`${id}-danger-title`} className="font-mono text-mono-label text-destructive-text uppercase">
                // Zona de perigo
              </h3>
              <div className="grid">
                <Button
                  type="button"
                  variant="destructive-solid"
                  size="lg"
                  disabled={isBusy || !onDelete}
                  aria-describedby={`${id}-delete-hint`}
                  onClick={() => handleAction('delete')}
                >
                  {pendingAction === 'delete'
                    ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                    : <Trash2 aria-hidden="true" />}
                  {pendingAction === 'delete' ? 'Excluindo...' : 'Excluir curso'}
                </Button>
              </div>
              <p id={`${id}-delete-hint`} className="break-all font-mono text-mono-label text-muted-foreground">
                DELETE {coursePath} · remove módulos e aulas
              </p>
            </section>

            {error && <p role="alert" className="text-body-sm text-destructive-text">{error}</p>}
          </div>
        </CardContent>
      </Card>
    </aside>
  )
}
