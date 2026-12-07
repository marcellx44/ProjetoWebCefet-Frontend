import { useEffect, useState } from 'react'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { categoryService } from '@/services/categoryService'
import type { Category, CategoryStatus, CreateCategoryPayload, PaginatedCategories, UpdateCategoryPayload } from '@/types/category'

type EstadoPainel = { modo: 'create' } | { modo: 'view' | 'edit'; id: number } | null

export type FiltrosCategorias = { name: string; status: CategoryStatus | 'all' }
const filtrosIniciais: FiltrosCategorias = { name: '', status: 'all' }

const ITENS_POR_PAGINA = 5

export function useCategorias() {
    const [filtros, setFiltros] = useState(filtrosIniciais)
    const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosIniciais)
    const accessToken = getAuthSession()?.tokens.accessToken
    const [lista, setLista] = useState<PaginatedCategories>()
    const [paginaAtual, setPaginaAtual] = useState(1)
    const [atualizacao, setAtualizacao] = useState(0)
    const [painel, setPainel] = useState<EstadoPainel>(null)
    const [categoriaParaExcluir, setCategoriaParaExcluir] = useState<Category | null>(null)
    const [salvando, setSalvando] = useState(false)
    const [erroLista, setErroLista] = useState('')
    const [erroPainel, setErroPainel] = useState('')
    const [erroExclusao, setErroExclusao] = useState('')
    const [mensagem, setMensagem] = useState('')

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        categoryService.list(paginaAtual, ITENS_POR_PAGINA, controller.signal, {
            name: filtrosAplicados.name || undefined,
            status: filtrosAplicados.status === 'all' ? undefined : filtrosAplicados.status,
        })
            .then((resposta) => {
                if (controller.signal.aborted) return
                if (paginaAtual > resposta.meta.totalPages && resposta.meta.totalPages > 0) {
                    setPaginaAtual(resposta.meta.totalPages)
                    return
                }
                setLista(resposta)
            })
            .catch((erro: unknown) => {
                if (!controller.signal.aborted) {
                    setErroLista(getAuthErrorMessage(erro, 'Não foi possível carregar as categorias.'))
                }
            })

        return () => controller.abort()
    }, [accessToken, paginaAtual, atualizacao, filtrosAplicados])

    const categoriaSelecionada =
        painel && painel.modo !== 'create'
            ? lista?.data.find((item) => item.id === painel.id) ?? null
            : null

    const painelAberto = painel?.modo === 'create' || categoriaSelecionada !== null

    function abrirExclusao(categoria: Category) {
        if (salvando) return
        setMensagem('')
        setErroExclusao('')
        setCategoriaParaExcluir(categoria)
    }

    function abrirPainel(proximo: EstadoPainel) {
        if (salvando) return
        setErroPainel('')
        setMensagem('')
        setPainel(proximo)
    }

    function aplicarFiltros() {
        if (salvando) return
        setPainel(null)
        setMensagem('')
        setLista(undefined)
        setErroLista('')
        setPaginaAtual(1)
        setFiltrosAplicados({ ...filtros, name: filtros.name.trim() })
    }

    function mudarPagina(pagina: number) {
        if (salvando || pagina === paginaAtual) return
        abrirPainel(null)
        setLista(undefined)
        setErroLista('')
        setPaginaAtual(pagina)
    }

    function recarregarLista() {
        setLista(undefined)
        setErroLista('')
        setAtualizacao((valor) => valor + 1)
    }

    async function salvarCategoria(operacao: () => Promise<Category>, sucesso: string) {
        if (!accessToken || salvando) return
        setSalvando(true)
        setErroPainel('')

        try {
            await operacao()
            setPainel(null)
            setMensagem(sucesso)
            recarregarLista()
        } catch (erro) {
            setErroPainel(getAuthErrorMessage(erro, 'Não foi possível salvar a categoria.'))
        } finally {
            setSalvando(false)
        }
    }

    async function excluirCategoria() {
        if (!accessToken || salvando || !categoriaParaExcluir) return

        setSalvando(true)
        setErroExclusao('')
        try {
            await categoryService.delete(categoriaParaExcluir.id)
            setCategoriaParaExcluir(null)
            setPainel(null)
            setMensagem('Categoria excluída.')
            if (lista?.data.length === 1 && paginaAtual > 1) setPaginaAtual(paginaAtual - 1)
            recarregarLista()
        } catch (erro) {
            setErroExclusao(getAuthErrorMessage(erro, 'Não foi possível excluir a categoria.'))
        } finally {
            setSalvando(false)
        }
    }

    return {
        filtros, setFiltros, accessToken, lista, painel, categoriaSelecionada, painelAberto,
        categoriaParaExcluir, setCategoriaParaExcluir, salvando, erroLista, erroPainel,
        erroExclusao, mensagem, abrirPainel, abrirExclusao, aplicarFiltros, mudarPagina, excluirCategoria,
        criarCategoria: (dados: CreateCategoryPayload) => salvarCategoria(() => categoryService.create(dados), 'Categoria criada.'),
        editarCategoria: (id: number, dados: UpdateCategoryPayload) => salvarCategoria(() => categoryService.update(id, dados), 'Categoria atualizada.'),
    }
}
