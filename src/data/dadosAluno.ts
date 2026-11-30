export type StatusMatricula = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

export type MatriculaAluno = {
  userId: number
  cursoId: number
  progresso: number
  status: StatusMatricula
}

export type CertificadoAluno = {
  userId: number
  cursoId: number
  codigo: string
  emitidoEm: string
  status: 'VÁLIDO'
}

const matriculas: MatriculaAluno[] = [
  { userId: 42, cursoId: 1, progresso: 24, status: 'ACTIVE' },
  { userId: 42, cursoId: 2, progresso: 69, status: 'ACTIVE' },
  { userId: 42, cursoId: 3, progresso: 67, status: 'ACTIVE' },
  { userId: 42, cursoId: 5, progresso: 100, status: 'COMPLETED' },
]

const certificados: CertificadoAluno[] = [
  { userId: 42, cursoId: 5, codigo: 'CERT-2026-0031', emitidoEm: '02/09/2026', status: 'VÁLIDO' },
]

export function obterMatriculasDoUsuario(userId: number): MatriculaAluno[] {
  return matriculas.filter((matricula) => matricula.userId === userId)
}

export function obterCertificadosDoUsuario(userId: number): CertificadoAluno[] {
  return certificados.filter((certificado) => certificado.userId === userId)
}

const progressoInicial: { userId: number; cursoId: number; aulasConcluidas: number[] }[] = [
  { userId: 42, cursoId: 1, aulasConcluidas: [1, 2, 3] },
]

export function obterAulasConcluidas(userId: number, cursoId: number): number[] {
  const chave = `cursoscefet:progresso:${userId}:${cursoId}`
  if (typeof window !== 'undefined') {
    const salvo = window.localStorage.getItem(chave)
    if (salvo) {
      try {
        const ids: unknown = JSON.parse(salvo)
        if (Array.isArray(ids) && ids.every((id) => Number.isInteger(id))) return ids
      } catch {
        // Log do daniel : 
      }
    }
  }

  return progressoInicial.find((registro) => registro.userId === userId && registro.cursoId === cursoId)
    ?.aulasConcluidas ?? []
}

export function salvarAulasConcluidas(userId: number, cursoId: number, aulasConcluidas: number[]) {
  if (typeof window === 'undefined') return
  const chave = `cursoscefet:progresso:${userId}:${cursoId}`
  window.localStorage.setItem(chave, JSON.stringify(aulasConcluidas))
}
