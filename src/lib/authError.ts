import { isAxiosError } from 'axios'

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError<{ message?: string | string[] }>(error)) return fallback
  if (!error.response) return 'Não foi possível acessar o serviço. Verifique se o backend está iniciado.'
  if (error.response.status >= 500) return fallback

  const message = error.response.data?.message
  if (typeof message === 'string' && message.trim()) return message
  if (Array.isArray(message)) {
    const messages = message.filter((item) => typeof item === 'string' && item.trim())
    if (messages.length) return messages.join(' ')
  }
  return fallback
}
