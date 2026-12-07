import { useId } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { FormField } from '@/components/FormField/FormField'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { Question } from '@/types/question'

export interface OptionDraft {
  key: string
  text: string
  isCorrect: boolean
}

export interface QuestionDraft {
  key: string
  id?: number
  type?: Question['type']
  correctAnswer?: string | null
  statement: string
  options: OptionDraft[]
}

interface QuestionEditorProps {
  question: QuestionDraft
  index: number
  error?: string
  disabled?: boolean
  canRemove: boolean
  onChange: (question: QuestionDraft) => void
  onRemove: () => void
}

const MIN_ALTERNATIVAS = 2
const MAX_ALTERNATIVAS = 6

export const QuestionEditor = ({ question, index, error, disabled, canRemove, onChange, onRemove }: QuestionEditorProps) => {
  const id = useId()
  const errorId = `${id}-error`

  const mudarTexto = (key: string, text: string) => {
    onChange({ ...question, options: question.options.map((option) => option.key === key ? { ...option, text } : option) })
  }

  const marcarCorreta = (key: string) => {
    onChange({ ...question, options: question.options.map((option) => ({ ...option, isCorrect: option.key === key })) })
  }

  const adicionarAlternativa = () => {
    onChange({ ...question, options: [...question.options, { key: crypto.randomUUID(), text: '', isCorrect: false }] })
  }

  const removerAlternativa = (key: string) => {
    onChange({ ...question, options: question.options.filter((option) => option.key !== key) })
  }

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-mono text-mono-label text-muted-foreground uppercase">// Pergunta {index + 1}</h2>
          <Button type="button" variant="ghost" size="sm" onClick={onRemove} disabled={disabled || !canRemove}>
            <Trash2 aria-hidden="true" />
            Remover
          </Button>
        </div>

        <FormField id={`${id}-statement`} label="Enunciado">
          {(control) => (
            <Textarea
              {...control}
              value={question.statement}
              onChange={(event) => onChange({ ...question, statement: event.target.value })}
              maxLength={1000}
              disabled={disabled}
              className="min-h-20"
            />
          )}
        </FormField>

        {question.type === 'DISCURSIVE' ? (
          <FormField id={`${id}-correct-answer`} label="Resposta de referência (opcional)">
            {(control) => (
              <Textarea {...control} value={question.correctAnswer ?? ''} disabled={disabled}
                onChange={(event) => onChange({ ...question, correctAnswer: event.target.value })} />
            )}
          </FormField>
        ) : (
        <fieldset className="space-y-2" aria-describedby={error ? errorId : undefined}>
          <legend className="text-label-md text-foreground">Alternativas</legend>
          <p className="text-body-sm text-muted-foreground">Marque a alternativa correta. Mínimo de {MIN_ALTERNATIVAS} alternativas.</p>

          {question.options.map((option, optionIndex) => (
            <div key={option.key} className="flex items-center gap-3">
              <label className="flex shrink-0 cursor-pointer items-center gap-2 text-body-sm text-foreground">
                <input
                  type="radio"
                  name={`${id}-correta`}
                  checked={option.isCorrect}
                  onChange={() => marcarCorreta(option.key)}
                  disabled={disabled}
                  aria-label={`Alternativa ${optionIndex + 1} é a correta`}
                  className="size-4 cursor-pointer accent-primary"
                />
                Correta
              </label>
              <Input
                aria-label={`Texto da alternativa ${optionIndex + 1}`}
                value={option.text}
                onChange={(event) => mudarTexto(option.key, event.target.value)}
                maxLength={300}
                disabled={disabled}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remover alternativa ${optionIndex + 1}`}
                onClick={() => removerAlternativa(option.key)}
                disabled={disabled || question.options.length <= MIN_ALTERNATIVAS}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={adicionarAlternativa}
            disabled={disabled || question.options.length >= MAX_ALTERNATIVAS}
          >
            <Plus aria-hidden="true" />
            Adicionar alternativa
          </Button>
        </fieldset>
        )}

        {error && <p id={errorId} className="text-body-sm text-destructive-text">{error}</p>}
      </CardContent>
    </Card>
  )
}
