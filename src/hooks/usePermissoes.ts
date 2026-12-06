import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
import type { PermissionFormErrors } from '@/components/PermissionForm/PermissionForm'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { permissionService } from '@/services/permissionService'
import type { CreatePermissionPayload, PaginatedPermissions, Permission, PermissionResource } from '@/types/permission'

export type FiltroRecurso = PermissionResource | 'all'
type ConsultaPermissoes = { page: number; recurso: FiltroRecurso }
const ITENS_POR_PAGINA = 6

export function usePermissoes() {
    const accessToken = getAuthSession()?.tokens.accessToken
    const [lista, setLista] = useState<PaginatedPermissions>()
    const [recursoSelecionado, setRecursoSelecionado] = useState<FiltroRecurso>('all')
    const [consulta, setConsulta] = useState<ConsultaPermissoes>({ page: 1, recurso: 'all' })
    const [confirmacao, setConfirmacao] = useState<{ titulo: string; mensagem: string; recurso?: PermissionResource }>()
    const [erroLista, setErroLista] = useState('')
    const [erroExclusao, setErroExclusao] = useState('')
    const [operando, setOperando] = useState(false)
    const [editando, setEditando] = useState<Permission | null>(null)
    const [permissaoParaExcluir, setPermissaoParaExcluir] = useState<Permission | null>(null)
    const [versaoFormulario, setVersaoFormulario] = useState(0)

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        permissionService.list({
            page: consulta.page,
            limit: ITENS_POR_PAGINA,
            resource: consulta.recurso === 'all' ? undefined : consulta.recurso,
        }, controller.signal)
            .then((resposta) => {
                if (controller.signal.aborted) return
                if (resposta.meta.totalPages < consulta.page) {
                    setConsulta({ ...consulta, page: resposta.meta.totalPages })
                    return
                }
                setLista(resposta)
            })
            .catch((erro: unknown) => {
                if (!controller.signal.aborted) {
                    setErroLista(getAuthErrorMessage(erro, 'Não foi possível carregar as permissões.'))
                }
            })

        return () => controller.abort()
    }, [accessToken, consulta])

    function consultar(novaConsulta?: ConsultaPermissoes) {
        setLista(undefined)
        setErroLista('')
        setConsulta((atual) => novaConsulta ?? { ...atual })
    }

    function handleFiltrar() {
        consultar({ page: 1, recurso: recursoSelecionado })
        setConfirmacao(undefined)
    }

    function preencherFormulario(permissao: Permission | null) {
        setEditando(permissao)
        setVersaoFormulario((versao) => versao + 1)
    }

    async function salvarPermissao(dados: CreatePermissionPayload): Promise<PermissionFormErrors | void> {
        if (!accessToken || operando) return
        setConfirmacao(undefined)
        setOperando(true)
        try {
            const permissao = editando
                ? await permissionService.update(editando.id, {
                    name: dados.name === editando.name ? undefined : dados.name,
                    resource: dados.resource === editando.resource ? undefined : dados.resource,
                    description: dados.description === editando.description ? undefined : dados.description,
                })
                : await permissionService.create(dados)
            setConfirmacao({
                titulo: editando ? 'Permissão atualizada' : 'Permissão criada',
                mensagem: `Permissão ${permissao.name} ${editando ? 'atualizada' : 'adicionada ao catálogo'}.`,
                recurso: permissao.resource,
            })
            preencherFormulario(null)
            consultar()
        } catch (erro) {
            if (isAxiosError(erro) && erro.response?.status === 409) {
                return { name: getAuthErrorMessage(erro, 'Já existe uma permissão com esse nome.') }
            } else {
                return { form: getAuthErrorMessage(erro, 'Não foi possível salvar a permissão.') }
            }
        } finally {
            setOperando(false)
        }
    }

    async function excluirPermissao() {
        if (!accessToken || operando || !permissaoParaExcluir) return

        setOperando(true)
        setErroExclusao('')
        try {
            await permissionService.delete(permissaoParaExcluir.id)
            if (editando?.id === permissaoParaExcluir.id) preencherFormulario(null)
            setPermissaoParaExcluir(null)
            setConfirmacao({
                titulo: 'Permissão excluída',
                mensagem: `Permissão ${permissaoParaExcluir.name} removida do catálogo.`,
            })
            consultar()
        } catch (erro) {
            setErroExclusao(getAuthErrorMessage(erro, 'Não foi possível excluir a permissão.'))
        } finally {
            setOperando(false)
        }
    }

    return {
        accessToken, lista, recursoSelecionado, setRecursoSelecionado, consulta,
        confirmacao, setConfirmacao, erroLista, erroExclusao, setErroExclusao, operando,
        editando, permissaoParaExcluir, setPermissaoParaExcluir, versaoFormulario,
        handleFiltrar, consultar, preencherFormulario, salvarPermissao, excluirPermissao,
    }
}
