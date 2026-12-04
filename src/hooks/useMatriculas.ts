import { useEffect, useRef, useState } from 'react'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { enrollmentService } from '@/services/enrollmentService'
import type { CatalogoMatriculas, Enrollment, EnrollmentChanges, FiltrosMatriculas } from '@/types/enrollment'

const ITENS_POR_PAGINA = 6
const catalogoInicial: CatalogoMatriculas = {
    nomesAlunos: {},
    nomesCursos: {},
    alunosAtivos: [],
    cursosPublicados: [],
}

export const filtrosIniciais: FiltrosMatriculas = { courseId: 'all', status: 'all' }

function correspondeAosFiltros({ courseId, status }: Enrollment, filtros: FiltrosMatriculas) {
    return (filtros.courseId === 'all' || filtros.courseId === courseId) &&
        (filtros.status === 'all' || filtros.status === status)
}

function obterTotalPaginas(itens: Enrollment[]) {
    return Math.max(1, Math.ceil(itens.length / ITENS_POR_PAGINA))
}

export function useMatriculas() {
    const accessToken = getAuthSession()?.tokens.accessToken
    const [matriculas, setMatriculas] = useState<Enrollment[]>([])
    const [catalogo, setCatalogo] = useState(catalogoInicial)
    const [catalogoDisponivel, setCatalogoDisponivel] = useState(false)
    const [erroCatalogo, setErroCatalogo] = useState('')
    const [erroLista, setErroLista] = useState('')
    const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosIniciais)
    const [paginaAtual, setPaginaAtual] = useState(1)
    const [carregando, setCarregando] = useState(true)
    const [operando, setOperando] = useState(false)
    const [mensagem, setMensagem] = useState('')
    const [erroOperacao, setErroOperacao] = useState('')
    const operacaoEmAndamento = useRef(false)

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        const { signal } = controller

        enrollmentService.listar(accessToken, signal)
            .then((itens) => {
                if (!signal.aborted) setMatriculas(itens)
            })
            .catch((erro: unknown) => {
                if (!signal.aborted) setErroLista(getAuthErrorMessage(erro, 'Não foi possível listar as matrículas.'))
            })
            .finally(() => {
                if (!signal.aborted) setCarregando(false)
            })

        enrollmentService.listarCatalogo(accessToken, signal)
            .then((itens) => {
                if (signal.aborted) return
                setCatalogo(itens)
                setCatalogoDisponivel(true)
            })
            .catch((erro: unknown) => {
                if (!signal.aborted) setErroCatalogo(getAuthErrorMessage(erro, 'Não foi possível carregar os alunos e cursos.'))
            })

        return () => controller.abort()
    }, [accessToken])

    const filtradas = matriculas.filter((item) => correspondeAosFiltros(item, filtrosAplicados))
    const totalPaginas = obterTotalPaginas(filtradas)
    const paginaVisivel = Math.min(paginaAtual, totalPaginas)
    const inicio = (paginaVisivel - 1) * ITENS_POR_PAGINA

    function aplicarFiltros(filtros: FiltrosMatriculas) {
        setFiltrosAplicados(filtros)
        setPaginaAtual(1)
        setMensagem('')
    }

    function limparFeedback() {
        setMensagem('')
        setErroOperacao('')
    }

    async function executar(
        operacao: (token: string) => Promise<Enrollment | void>,
        sucesso: string,
        acao: { tipo: 'criar' } | { tipo: 'editar'; id: number } | { tipo: 'excluir'; id: number },
    ) {
        if (!accessToken || carregando || erroLista || operacaoEmAndamento.current) return false

        operacaoEmAndamento.current = true
        setOperando(true)
        limparFeedback()

        try {
            const matricula = await operacao(accessToken)
            let itens = matriculas
            if (acao.tipo === 'excluir') {
                itens = matriculas.filter(({ id }) => id !== acao.id)
            } else if (matricula) {
                itens = acao.tipo === 'criar'
                    ? [...matriculas, matricula]
                    : matriculas.map((item) => item.id === acao.id ? matricula : item)
            }
            const atualizadas = itens.filter((item) => correspondeAosFiltros(item, filtrosAplicados))
            const paginas = obterTotalPaginas(atualizadas)
            setMatriculas(itens)

            const novaMatricula = acao.tipo === 'criar' ? matricula : undefined
            if (novaMatricula && correspondeAosFiltros(novaMatricula, filtrosAplicados)) {
                setPaginaAtual(paginas)
            } else {
                setPaginaAtual((pagina) => Math.min(pagina, paginas))
            }

            setMensagem(novaMatricula && !correspondeAosFiltros(novaMatricula, filtrosAplicados)
                ? 'Matrícula criada. Para vê-la, ajuste os filtros atuais.'
                : sucesso)
            return true
        } catch (erro) {
            setErroOperacao(getAuthErrorMessage(erro, 'Não foi possível concluir a operação.'))
            return false
        } finally {
            operacaoEmAndamento.current = false
            setOperando(false)
        }
    }

    return {
        dados: filtradas.slice(inicio, inicio + ITENS_POR_PAGINA),
        catalogo,
        catalogoDisponivel,
        erroCatalogo,
        erroLista: accessToken ? erroLista : 'Entre na sua conta para consultar as matrículas.',
        paginacao: { paginaAtual: paginaVisivel, totalPaginas, onMudarPagina: setPaginaAtual },
        carregando: Boolean(accessToken) && carregando,
        operando,
        mensagem,
        erroOperacao,
        aplicarFiltros,
        limparFeedback,
        criar: (userId: number, courseId: number) =>
            executar((token) => enrollmentService.criar({ userId, courseId }, token), 'Matrícula criada com sucesso.', { tipo: 'criar' }),
        editar: (id: number, alteracoes: EnrollmentChanges) =>
            executar((token) => enrollmentService.editar(id, alteracoes, token), 'Matrícula atualizada.', { tipo: 'editar', id }),
        cancelar: (id: number) =>
            executar((token) => enrollmentService.cancelar(id, token), 'Matrícula cancelada.', { tipo: 'editar', id }),
        excluir: (id: number) =>
            executar((token) => enrollmentService.excluir(id, token), 'Matrícula excluída.', { tipo: 'excluir', id }),
    }
}
