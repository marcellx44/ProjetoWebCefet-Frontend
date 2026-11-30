export type SituacaoAvaliacao = 'PENDENTE' | 'APROVADA' | 'LIMITE ATINGIDO'

export type TentativaAvaliacao = {
  numero: number
  nota: number
  resultado: 'APROVADA' | 'REPROVADA'
  data: string
}

export type Avaliacao = {
  userId: number
  id: number
  nome: string
  curso: string
  tipo: 'FINAL' | 'MODULE'
  notaMinima: number
  limiteTentativas: number
  situacao: SituacaoAvaliacao
  tentativas: TentativaAvaliacao[]
}

const avaliacoes: Avaliacao[] = [
  {
    userId: 42,
    id: 7,
    nome: 'Avaliação final',
    curso: 'NestJS do Zero',
    tipo: 'FINAL',
    notaMinima: 70,
    limiteTentativas: 3,
    situacao: 'PENDENTE',
    tentativas: [
      { numero: 1, nota: 58, resultado: 'REPROVADA', data: '28/10/2026 · 19:12' },
    ],
  },
  {
    userId: 42,
    id: 8,
    nome: 'Módulo 02 · Knex',
    curso: 'NestJS do Zero',
    tipo: 'MODULE',
    notaMinima: 60,
    limiteTentativas: 3,
    situacao: 'APROVADA',
    tentativas: [
      { numero: 1, nota: 52, resultado: 'REPROVADA', data: '21/10/2026 · 14:30' },
      { numero: 2, nota: 82, resultado: 'APROVADA', data: '22/10/2026 · 10:15' },
    ],
  },
  {
    userId: 42,
    id: 9,
    nome: 'Módulo 01 · Introdução',
    curso: 'NestJS do Zero',
    tipo: 'MODULE',
    notaMinima: 60,
    limiteTentativas: 3,
    situacao: 'APROVADA',
    tentativas: [
      { numero: 1, nota: 78, resultado: 'APROVADA', data: '18/10/2026 · 09:40' },
    ],
  },
  {
    userId: 42,
    id: 10,
    nome: 'Módulo 01 · Componentes',
    curso: 'React Moderno',
    tipo: 'MODULE',
    notaMinima: 60,
    limiteTentativas: 3,
    situacao: 'LIMITE ATINGIDO',
    tentativas: [
      { numero: 1, nota: 45, resultado: 'REPROVADA', data: '10/10/2026 · 11:20' },
      { numero: 2, nota: 52, resultado: 'REPROVADA', data: '11/10/2026 · 11:45' },
      { numero: 3, nota: 48, resultado: 'REPROVADA', data: '12/10/2026 · 12:05' },
    ],
  },
]

export function obterAvaliacoesDoUsuario(userId: number): Avaliacao[] {
  return avaliacoes.filter((avaliacao) => avaliacao.userId === userId)
}
