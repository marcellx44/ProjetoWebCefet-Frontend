import { Link } from 'react-router'
import { Eye } from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table'
import { obterAvaliacoesDoUsuario } from '../../../data/avaliacoes'
import { obterUsuarioAtual } from '../../../data/usuarioAtual'

function Avaliacoes() {
  const usuario = obterUsuarioAtual()
  const avaliacoes = obterAvaliacoesDoUsuario(usuario.id)

  return (
    <LayoutAluno caminho="~/aluno/avaliacoes">
      <div className="px-[22px] pb-[30px] pt-5 max-[700px]:px-[14px] max-[700px]:pb-[26px]">
        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// ALUNO · AVALIAÇÕES</p>
          <h1 className="m-0 text-[22px] font-semibold leading-[1.3] text-[#111827]">Avaliações</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">Avaliações dos módulos (MODULE) e final (FINAL) dos cursos em que você está matriculado.</span>
        </header>

        <Separator className="mb-4 mt-[18px]" />

        <p className="mb-[17px] mt-0 font-mono text-[9px] text-[#64748b]">
          GET /users/{usuario.id}/assessments&nbsp; · &nbsp;GET /assessments/:id/attempts
        </p>

        <Table aria-label="Avaliações" className="min-w-[760px] border-collapse text-left text-foreground">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                  <TableHead className="h-7 w-[23%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">AVALIAÇÃO</TableHead>
                  <TableHead className="h-7 w-[18%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">CURSO</TableHead>
                  <TableHead className="h-7 w-[10%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">TIPO</TableHead>
                  <TableHead className="h-7 w-[11%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">NOTA MÍNIMA</TableHead>
                  <TableHead className="h-7 w-[11%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">TENTATIVAS</TableHead>
                  <TableHead className="h-7 w-[17%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">SITUAÇÃO</TableHead>
                  <TableHead className="h-7 w-[6%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">AÇÕES</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {avaliacoes.map((avaliacao) => (
                <TableRow key={avaliacao.id} className="hover:bg-transparent">
                  <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] text-[10px]">{avaliacao.nome}</TableCell>
                  <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] text-[10px]">{avaliacao.curso}</TableCell>
                  <TableCell className="h-11 border-b border-border px-[11px] py-0">
                    <span className={`inline-flex items-center rounded-[3px] border px-[5px] py-0.5 font-mono text-[7px] leading-[1.3] ${avaliacao.tipo === 'FINAL' ? 'border-transparent bg-[#fff3cd] text-[#8a5b00]' : 'border-border text-[#64748b]'}`}>
                      {avaliacao.tipo}
                    </span>
                  </TableCell>
                  <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] font-mono text-[9px]">{avaliacao.notaMinima}</TableCell>
                  <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] font-mono text-[9px]">
                    {avaliacao.tentativas.length} / {avaliacao.limiteTentativas}
                  </TableCell>
                  <TableCell className="h-11 border-b border-border px-[11px] py-0">
                    <span className={`inline-flex items-center gap-1 rounded-[3px] border px-[5px] py-0.5 font-mono text-[7px] leading-[1.3] ${avaliacao.situacao === 'APROVADA' ? 'border-transparent bg-[#d9f8e7] text-[#008747]' : avaliacao.situacao === 'LIMITE ATINGIDO' ? 'border-transparent bg-[#ffe0e0] text-[#c62828]' : 'border-border bg-white text-[#64748b]'}`}>
                      {avaliacao.situacao !== 'PENDENTE' && <i className="size-1 rounded-full bg-current" aria-hidden="true" />}
                      {avaliacao.situacao}
                    </span>
                  </TableCell>
                  <TableCell className="h-11 border-b border-border px-[11px] py-0">
                    <Link
                      className="grid size-6 place-items-center rounded text-[#64748b] hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#589edb] [&_svg]:size-[13px]"
                      to={`/aluno/avaliacoes/${avaliacao.id}`}
                      aria-label={`Ver avaliação: ${avaliacao.nome}`}
                    >
                      <Eye aria-hidden="true" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
        </Table>
      </div>
    </LayoutAluno>
  )
}

export default Avaliacoes
