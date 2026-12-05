import { getAuthSession } from '@/lib/authSession'
import { obterIniciais } from '@/lib/utils'
import type { AuthUser } from '@/types/auth'

export type Usuario = {
  id: number
  nome: string
  iniciais: string
  funcao: string
}

export function mapUsuarioAtual(user: AuthUser): Usuario {
  const funcoes = { ADMIN: 'Administrador', INSTRUCTOR: 'Instrutor', STUDENT: 'Aluno' }
  return {
    id: user.id,
    nome: user.name,
    iniciais: obterIniciais(user.name),
    funcao: funcoes[user.profile.role],
  }
}

export function obterUsuarioAtual(): Usuario {
  const session = getAuthSession()
  return session ? mapUsuarioAtual(session.user) : { id: 0, nome: 'Visitante', iniciais: 'V', funcao: 'Visitante' }
}
