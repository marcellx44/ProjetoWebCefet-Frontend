import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/PageHeader/PageHeader'

const aulas = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08'] as const

const progressoInicial = [
  { aluno: 'Ana Souza', concluidas: 4 },
  { aluno: 'Bruno Carvalho', concluidas: 6 },
  { aluno: 'Camila Rocha', concluidas: 8 },
  { aluno: 'Diego Alves', concluidas: 5 },
  { aluno: 'Eduarda Lima', concluidas: 7 },
  { aluno: 'Felipe Nunes', concluidas: 2 },
] as const

export function Progresso() {
  const [aulasConcluidas, setAulasConcluidas] = useState<boolean[][]>(
    () => progressoInicial.map(({ concluidas }) => aulas.map((_, indice) => indice < concluidas)),
  )

  function alternarAula(indiceAluno: number, indiceAula: number) {
    setAulasConcluidas((atuais) => atuais.map((aulasDoAluno, indice) => (
      indice === indiceAluno
        ? aulasDoAluno.map((concluida, aula) => aula === indiceAula ? !concluida : concluida)
        : aulasDoAluno
    )))
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <span>NestJS do Zero</span>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Progresso</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · PROGRESSO"
        titulo="Progresso · NestJS do Zero"
        descricao="Aulas concluídas por aluno. Cada célula é uma aula do curso."
      />

      <section aria-label="Progresso dos alunos no curso NestJS do Zero" className="min-w-0 rounded-lg border border-border bg-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-0.5">
          <p className="font-mono text-mono-label text-muted-foreground">// AULAS × ALUNOS</p>
          <p className="font-mono text-mono-label text-muted-foreground">GET /courses/12/progress?status=ACTIVE</p>
        </div>

        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <table className="border-separate border-spacing-x-1 border-spacing-y-1 text-left">
            <thead>
              <tr>
                <th scope="col" className="w-36 min-w-36" />
                {aulas.map((aula) => (
                  <th key={aula} scope="col" className="w-[42px] text-center font-mono text-mono-label font-medium text-muted-foreground">
                    {aula}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {progressoInicial.map(({ aluno }, indiceAluno) => (
                <tr key={aluno}>
                  <th scope="row" className="whitespace-nowrap pr-2 text-label-sm font-normal text-foreground">
                    {aluno}
                  </th>
                  {aulas.map((aula, indiceAula) => {
                    const concluida = aulasConcluidas[indiceAluno][indiceAula]

                    return (
                      <td key={aula}>
                        <button
                          type="button"
                          aria-label={`${aluno}, ${aula}: ${concluida ? 'concluída' : 'não concluída'}. Alternar conclusão.`}
                          aria-pressed={concluida}
                          title={`${aluno} · ${aula}`}
                          onClick={() => alternarAula(indiceAluno, indiceAula)}
                          className={`block h-5 w-[42px] cursor-pointer rounded-[3px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                            concluida
                              ? 'border-primary bg-primary hover:bg-primary/85'
                              : 'border-border bg-muted hover:border-primary/50'
                          }`}
                        />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div aria-label="Legenda de conclusão" className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-mono-label text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-primary" />
            completed: true
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-[2px] border border-border bg-muted" />
            completed: false
          </span>
        </div>
      </section>
    </div>
  )
}
