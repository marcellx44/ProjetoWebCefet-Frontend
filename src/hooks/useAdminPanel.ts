import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
import type { EditarUsuarioError, EditarUsuarioValues } from '@/components/EditarUsuarioDialog/EditarUsuarioDialog'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { adminPanelService, type AdminPanelSummary } from '@/services/adminPanelService'
import { profileService } from '@/services/profileService'
import { userService } from '@/services/userService'
import type { User, UserProfile } from '@/types/user'

export function useAdminPanel() {
    const [resumo, setResumo] = useState<AdminPanelSummary>()
    const [usuarios, setUsuarios] = useState<User[]>()
    const [perfis, setPerfis] = useState<UserProfile[]>()
    const [erroResumo, setErroResumo] = useState('')
    const [erroUsuarios, setErroUsuarios] = useState('')
    const [erroPerfis, setErroPerfis] = useState('')
    const [mensagem, setMensagem] = useState('')
    const [usuarioEmEdicao, setUsuarioEmEdicao] = useState<User | null>(null)
    const [usuarioEmVisualizacao, setUsuarioEmVisualizacao] = useState<User | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        adminPanelService.getSummary(signal)
            .then((dados) => { if (!signal.aborted) setResumo(dados) })
            .catch((erro: unknown) => {
                if (!signal.aborted) setErroResumo(getAuthErrorMessage(erro, 'Não foi possível carregar os totais.'))
            })

        adminPanelService.listRecentUsers(signal)
            .then((dados) => { if (!signal.aborted) setUsuarios(dados) })
            .catch((erro: unknown) => {
                if (!signal.aborted) setErroUsuarios(getAuthErrorMessage(erro, 'Não foi possível carregar os usuários recentes.'))
            })

        profileService.list({ status: 'ACTIVE' })
            .then((dados) => { if (!signal.aborted) setPerfis(dados) })
            .catch((erro: unknown) => {
                if (!signal.aborted) setErroPerfis(getAuthErrorMessage(erro, 'Não foi possível carregar os perfis para editar usuários.'))
            })

        return () => controller.abort()
    }, [])

    function atualizarUsuario(usuario: User) {
        setUsuarios((atuais) => atuais?.map((item) => item.id === usuario.id ? usuario : item))
    }

    async function salvarEdicao(usuario: User, { payload, status }: EditarUsuarioValues): Promise<EditarUsuarioError | void> {
        setMensagem('')
        let dadosAtualizados = false
        try {
            if (Object.keys(payload).length > 0) {
                atualizarUsuario(await userService.update(usuario.id, payload))
                dadosAtualizados = true
            }
        } catch (erro) {
            if (isAxiosError(erro) && erro.response?.status === 409) {
                return getAuthErrorMessage(erro, '').includes('ADMIN') ? 'ultimo-admin' : 'email-em-uso'
            }
            return 'falha-no-envio'
        }

        try {
            if (status) atualizarUsuario(await userService.updateStatus(usuario.id, status))
        } catch (erro) {
            if (dadosAtualizados) setMensagem('Os dados foram atualizados, mas não foi possível alterar o status. Confira o erro no formulário.')
            if (isAxiosError(erro) && erro.response?.status === 409) return 'ultimo-admin'
            if (isAxiosError(erro) && erro.response?.status === 403 && usuario.id === getAuthSession()?.user.id) return 'proprio-usuario'
            return 'falha-no-envio'
        }

        setMensagem(`Usuário atualizado: ${payload.name ?? usuario.name}.`)
        setUsuarioEmEdicao(null)
    }

    const perfisEdicao = perfis && usuarioEmEdicao && !perfis.some(({ id }) => id === usuarioEmEdicao.profile.id)
        ? [usuarioEmEdicao.profile, ...perfis]
        : perfis ?? []

    return {
        resumo, usuarios, erroResumo, erroUsuarios, erroPerfis, mensagem,
        perfis: perfisEdicao,
        carregandoPerfis: !perfis && !erroPerfis,
        edicaoDisponivel: perfis !== undefined,
        usuarioEmEdicao, usuarioEmVisualizacao,
        visualizar: setUsuarioEmVisualizacao,
        editar: setUsuarioEmEdicao,
        salvarEdicao,
    }
}
