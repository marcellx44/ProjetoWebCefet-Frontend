import { useEffect, useState } from 'react'
import { Eye, Pencil, Plus, type LucideIcon } from 'lucide-react'
import { CategoryPanel } from '@/components/CategoryPanel/CategoryPanel'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Button } from '@/components/ui/button'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { categoryService } from '@/services/categoryService'
import type { Category, PaginatedCategories } from '@/types/category'

type EstadoPainel = { modo: 'create' } | { modo: 'view' | 'edit'; id: number } | null

const ITENS_POR_PAGINA = 5

function criarColunasCategorias(
    onVisualizar: (categoria: Category) => void,
    onEditar: (categoria: Category) => void,
): readonly ColunaDataTable<Category>[] {
    const acoes: readonly {
        rotulo: string
        icone: LucideIcon
        onAction: (categoria: Category) => void
    }[] = [
        { rotulo: 'Visualizar', icone: Eye, onAction: onVisualizar },
        { rotulo: 'Editar', icone: Pencil, onAction: onEditar },
    ]

    return [
        {
            id: 'nome',
            cabecalho: 'Nome',
            renderizar: (categoria) => (
                <span className="text-label-md text-foreground">{categoria.name}</span>
            ),
        },
        {
            id: 'descricao',
            cabecalho: 'Descrição',
            renderizar: (categoria) => categoria.description,
        },
        {
            id: 'status',
            cabecalho: 'Status',
            renderizar: (categoria) => <StatusBadge status={categoria.status} />,
        },
        {
            id: 'acoes',
            cabecalho: 'Ações',
            classeCelula: 'text-right',
            renderizar: (categoria) => (
                <div className="flex items-center justify-end gap-1">
                    {acoes.map(({ rotulo, icone: Icone, onAction }) => (
                        <Tooltip key={rotulo}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`${rotulo} categoria ${categoria.name}`}
                                        onClick={() => onAction(categoria)}
                                    />
                                }
                            >
                                <Icone aria-hidden="true" className="size-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>{rotulo}</TooltipContent>
                        </Tooltip>
                    ))}
                </div>
            ),
        },
    ]
}

export const Categorias = () => {
    const accessToken = getAuthSession()?.tokens.accessToken
    const [lista, setLista] = useState<PaginatedCategories>()
    const [paginaAtual, setPaginaAtual] = useState(1)
    const [atualizacao, setAtualizacao] = useState(0)
    const [painel, setPainel] = useState<EstadoPainel>(null)
    const [salvando, setSalvando] = useState(false)
    const [erroLista, setErroLista] = useState('')
    const [erroPainel, setErroPainel] = useState('')
    const [mensagem, setMensagem] = useState('')

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        categoryService.list(paginaAtual, ITENS_POR_PAGINA, controller.signal)
            .then((resposta) => {
                if (!controller.signal.aborted) setLista(resposta)
            })
            .catch((erro: unknown) => {
                if (!controller.signal.aborted) {
                    setErroLista(getAuthErrorMessage(erro, 'Não foi possível carregar as categorias.'))
                }
            })

        return () => controller.abort()
    }, [accessToken, paginaAtual, atualizacao])

    const categoriaSelecionada =
        painel && painel.modo !== 'create'
            ? lista?.data.find((item) => item.id === painel.id) ?? null
            : null

    const painelAberto = painel?.modo === 'create' || categoriaSelecionada !== null

    const colunasCategorias = criarColunasCategorias(
        (categoria) => abrirPainel({ id: categoria.id, modo: 'view' }),
        (categoria) => abrirPainel({ id: categoria.id, modo: 'edit' }),
    )

    function abrirPainel(proximo: EstadoPainel) {
        if (salvando) return
        setErroPainel('')
        setMensagem('')
        setPainel(proximo)
    }

    function mudarPagina(pagina: number) {
        if (salvando || pagina === paginaAtual) return
        abrirPainel(null)
        setLista(undefined)
        setErroLista('')
        setPaginaAtual(pagina)
    }

    async function salvarCategoria(operacao: () => Promise<Category>, sucesso: string) {
        if (!accessToken || salvando) return
        setSalvando(true)
        setErroPainel('')

        try {
            await operacao()
            setPainel(null)
            setMensagem(sucesso)
            setLista(undefined)
            setErroLista('')
            setAtualizacao((valor) => valor + 1)
        } catch (erro) {
            setErroPainel(getAuthErrorMessage(erro, 'Não foi possível salvar a categoria.'))
        } finally {
            setSalvando(false)
        }
    }

    return (
        <>
            <PageHeader
                titulo="Categorias"
                descricao="Categoria inativa impede criar ou publicar cursos nela."
                acao={
                    <Button type="button" disabled={!accessToken || salvando} onClick={() => abrirPainel({ modo: 'create' })}>
                        <Plus className="size-[18px]" />
                        Nova categoria
                    </Button>
                }
            />
            <p role="status" className="text-body-sm empty:hidden">{mensagem}</p>

            <div
                className={
                    painelAberto
                        ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]'
                        : 'grid grid-cols-1 items-start gap-6'
                }
            >
                <TooltipProvider>
                    <DataTable
                        colunas={colunasCategorias}
                        dados={lista?.data ?? []}
                        obterChave={(categoria) => categoria.id}
                        mensagemVazia={!accessToken
                            ? 'Entre na sua conta para consultar as categorias.'
                            : erroLista || (lista ? 'Nenhuma categoria encontrada.' : 'Carregando categorias…')}
                        paginacao={lista && {
                            paginaAtual: lista.meta.page,
                            totalPaginas: lista.meta.totalPages,
                            onMudarPagina: mudarPagina,
                        }}
                    />
                </TooltipProvider>

                {painel?.modo === 'create' && (
                    <CategoryPanel
                        key="create"
                        mode="create"
                        saving={salvando}
                        saveError={erroPainel}
                        onCreate={(dados) => salvarCategoria(() => categoryService.create(dados), 'Categoria criada.')}
                    />
                )}

                {painel && painel.modo !== 'create' && categoriaSelecionada && (
                    <CategoryPanel
                        key={`${categoriaSelecionada.id}-${painel.modo}`}
                        category={categoriaSelecionada}
                        mode={painel.modo}
                        saving={salvando}
                        saveError={erroPainel}
                        onSave={(id, dados) => salvarCategoria(() => categoryService.update(id, dados), 'Categoria atualizada.')}
                    />
                )}
            </div>
        </>
    )
}
