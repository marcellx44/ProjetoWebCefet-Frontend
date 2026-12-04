import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import { useLocation, useNavigate } from "react-router"
import { CircleAlert, Plus } from "lucide-react"
import { ConfirmarAcaoMatriculaDialog } from "@/components/ConfirmarAcaoMatriculaDialog/ConfirmarAcaoMatriculaDialog"
import { EditarUsuarioDialog, type EditarUsuarioError, type EditarUsuarioValues } from "@/components/EditarUsuarioDialog/EditarUsuarioDialog"
import { NovoUsuarioDialog, type NovoUsuarioError, type NovoUsuarioValues } from "@/components/NovoUsuarioDialog/NovoUsuarioDialog"
import { PageHeader } from "@/components/PageHeader/PageHeader"
import { UserFilters, type UserFilterValues } from "@/components/UserFilters/UserFilters"
import { UsersTable } from "@/components/UsersTable/UsersTable"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { getAuthErrorMessage } from "@/lib/authError"
import { getAuthSession } from "@/lib/authSession"
import { profileService } from "@/services/profileService"
import { userService } from "@/services/userService"
import type { User, UserProfile } from "@/types/user"

function montarConsulta({ status, profileId }: UserFilterValues) {
    const params = new URLSearchParams()
    if (status !== 'all') params.set('status', status)
    if (profileId !== 'all') params.set('profileId', String(profileId))
    params.set('page', '1')
    params.set('limit', '100')
    return `GET /users?${params.toString()}`
}

function statusDoErro(erro: unknown) {
    return isAxiosError(erro) ? erro.response?.status : undefined
}

export const Usuarios = () => {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const [filtros, setFiltros] = useState<UserFilterValues>({ status: 'ACTIVE', profileId: 'all' })
    const [usuarios, setUsuarios] = useState<User[] | null>(null)
    const [perfis, setPerfis] = useState<UserProfile[]>([])
    const [recarga, setRecarga] = useState(0)
    const [usuarioEmEdicao, setUsuarioEmEdicao] = useState<User | null>(null)
    const [edicaoAberta, setEdicaoAberta] = useState(false)
    const [modalAberto, setModalAberto] = useState(false)
    const [usuarioParaExcluir, setUsuarioParaExcluir] = useState<User | null>(null)
    const [excluindo, setExcluindo] = useState(false)
    const [erroExclusao, setErroExclusao] = useState('')
    const [mensagem, setMensagem] = useState('')

    useEffect(() => {
        let ativo = true

        async function carregar() {
            try {
                const [listaDeUsuarios, listaDePerfis] = await Promise.all([
                    userService.list({
                        status: filtros.status === 'all' ? undefined : filtros.status,
                        profileId: filtros.profileId === 'all' ? undefined : filtros.profileId,
                    }),
                    profileService.list({ status: 'ACTIVE' }),
                ])
                if (!ativo) return
                setUsuarios(listaDeUsuarios)
                setPerfis(listaDePerfis)
            } catch (erro) {
                if (!ativo) return
                const status = statusDoErro(erro)
                if (status === 401) navigate('/login', { replace: true })
                else if (status === 403) navigate('/403', { replace: true })
                else setMensagem(getAuthErrorMessage(erro, 'Não foi possível carregar os usuários.'))
            }
        }

        carregar()
        return () => {
            ativo = false
        }
    }, [filtros, recarga, navigate])

    function filtrar(novosFiltros: UserFilterValues) {
        setMensagem('')
        setFiltros(novosFiltros)
    }

    function abrirEdicao(usuario: User) {
        setUsuarioEmEdicao(usuario)
        setEdicaoAberta(true)
    }

    async function criarUsuario({ payload, status }: NovoUsuarioValues): Promise<NovoUsuarioError | void> {
        let usuario: User
        try {
            usuario = await userService.create(payload)
        } catch (erro) {
            return statusDoErro(erro) === 409 ? 'email-em-uso' : 'falha-no-envio'
        }

        try {
            if (status === 'INACTIVE') await userService.updateStatus(usuario.id, status)
            setMensagem(`Usuário criado: ${usuario.name}.`)
        } catch {
            setMensagem(`Usuário criado: ${usuario.name}. Não foi possível inativar; tente pela edição.`)
        }
        setModalAberto(false)
        setRecarga((atual) => atual + 1)
    }

    async function salvarEdicao(usuario: User, { payload, status }: EditarUsuarioValues): Promise<EditarUsuarioError | void> {
        try {
            if (Object.keys(payload).length > 0) await userService.update(usuario.id, payload)
        } catch (erro) {
            if (statusDoErro(erro) !== 409) return 'falha-no-envio'
            return getAuthErrorMessage(erro, '').includes('ADMIN') ? 'ultimo-admin' : 'email-em-uso'
        }

        try {
            if (status) await userService.updateStatus(usuario.id, status)
        } catch (erro) {
            setRecarga((atual) => atual + 1)
            if (statusDoErro(erro) === 409) return 'ultimo-admin'
            return usuario.id === getAuthSession()?.user.id ? 'proprio-usuario' : 'falha-no-envio'
        }

        setMensagem(`Usuário atualizado: ${payload.name ?? usuario.name}.`)
        setEdicaoAberta(false)
        setRecarga((atual) => atual + 1)
    }

    function abrirExclusao(usuario: User) {
        setErroExclusao('')
        setUsuarioParaExcluir(usuario)
    }

    async function excluirUsuario(usuario: User) {
        setExcluindo(true)
        setErroExclusao('')
        try {
            await userService.delete(usuario.id)
            setMensagem(`Usuário excluído: ${usuario.name}.`)
            setUsuarioParaExcluir(null)
            setRecarga((atual) => atual + 1)
        } catch (erro) {
            setErroExclusao(getAuthErrorMessage(erro, 'Não foi possível excluir o usuário. Tente novamente.'))
        } finally {
            setExcluindo(false)
        }
    }

    return (
        <>
            <PageHeader
                rota={rota}
                titulo="Usuários"
                descricao="Crie contas, altere perfil e status de acesso."
                acao={
                    <Button onClick={() => setModalAberto(true)}>
                        <Plus className="size-[18px]" />
                        Novo usuário
                    </Button>
                }
            />

            <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{mensagem}</p>

            <UserFilters profiles={perfis} defaultValues={filtros} onFilter={filtrar} />

            <p className="font-mono text-mono-sm text-muted-foreground">{montarConsulta(filtros)}</p>

            {usuarios && <UsersTable users={usuarios} onEdit={abrirEdicao} onDelete={abrirExclusao} />}

            <Alert>
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Ações</AlertTitle>
                <AlertDescription>
                    PATCH /users/:id · PATCH /users/:id/status · DELETE /users/:id (não é possível excluir ou inativar a si mesmo)
                </AlertDescription>
            </Alert>

            <NovoUsuarioDialog
                open={modalAberto}
                onOpenChange={setModalAberto}
                perfis={perfis}
                onSubmit={criarUsuario}
            />

            <EditarUsuarioDialog
                open={edicaoAberta}
                onOpenChange={setEdicaoAberta}
                usuario={usuarioEmEdicao}
                perfis={perfis}
                onSubmit={salvarEdicao}
            />

            {usuarioParaExcluir && (
                <ConfirmarAcaoMatriculaDialog
                    titulo="Excluir usuário?"
                    descricao={`${usuarioParaExcluir.name} (${usuarioParaExcluir.email}) perderá o acesso à plataforma.`}
                    rotuloConfirmacao={excluindo ? 'Excluindo...' : 'Excluir usuário'}
                    operando={excluindo}
                    erro={erroExclusao}
                    onVoltar={() => setUsuarioParaExcluir(null)}
                    onConfirmar={() => excluirUsuario(usuarioParaExcluir)}
                />
            )}
        </>
    )
}
