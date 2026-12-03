import { useState } from "react"
import { useLocation } from "react-router"
import { CircleAlert, Plus } from "lucide-react"
import { EditarUsuarioDialog, type EditarUsuarioError, type EditarUsuarioValues } from "@/components/EditarUsuarioDialog/EditarUsuarioDialog"
import { NovoUsuarioDialog } from "@/components/NovoUsuarioDialog/NovoUsuarioDialog"
import { PageHeader } from "@/components/PageHeader/PageHeader"
import { UserFilters, type UserFilterValues } from "@/components/UserFilters/UserFilters"
import { UsersTable } from "@/components/UsersTable/UsersTable"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { PaginatedUsers, User, UserProfile } from "@/types/user"

//mock
const perfis: UserProfile[] = [
    { id: 1, name: 'Administrator', role: 'ADMIN' },
    { id: 2, name: 'Instructor', role: 'INSTRUCTOR' },
    { id: 3, name: 'Student', role: 'STUDENT' },
]

const resposta: PaginatedUsers = {
    data: [
        { id: 42, name: 'Ana Souza', email: 'ana.souza@email.com', status: 'ACTIVE', profile: { id: 3, name: 'Student', role: 'STUDENT' }, createdAt: '2026-03-03T12:00:00.000Z', updatedAt: '2026-03-03T12:00:00.000Z' },
        { id: 18, name: 'Rafael Lima', email: 'rafael.lima@email.com', status: 'ACTIVE', profile: { id: 2, name: 'Instructor', role: 'INSTRUCTOR' }, createdAt: '2026-01-12T12:00:00.000Z', updatedAt: '2026-01-12T12:00:00.000Z' },
        { id: 7, name: 'Carla Mendes', email: 'carla.mendes@email.com', status: 'ACTIVE', profile: { id: 1, name: 'Administrator', role: 'ADMIN' }, createdAt: '2026-01-05T12:00:00.000Z', updatedAt: '2026-01-05T12:00:00.000Z' },
        { id: 21, name: 'André Costa', email: 'andre.costa@email.com', status: 'ACTIVE', profile: { id: 2, name: 'Instructor', role: 'INSTRUCTOR' }, createdAt: '2026-02-02T12:00:00.000Z', updatedAt: '2026-02-02T12:00:00.000Z' },
        { id: 53, name: 'Bruno Carvalho', email: 'bruno.c@email.com', status: 'ACTIVE', profile: { id: 3, name: 'Student', role: 'STUDENT' }, createdAt: '2026-09-05T12:00:00.000Z', updatedAt: '2026-09-05T12:00:00.000Z' },
        { id: 61, name: 'Diego Alves', email: 'diego.alves@email.com', status: 'INACTIVE', profile: { id: 3, name: 'Student', role: 'STUDENT' }, createdAt: '2026-08-14T12:00:00.000Z', updatedAt: '2026-10-01T12:00:00.000Z' },
    ],
    meta: { total: 6, page: 1, limit: 10, totalPages: 1 },
}

function montarConsulta({ status, profileId }: UserFilterValues) {
    const params = new URLSearchParams()
    if (status !== 'all') params.set('status', status)
    if (profileId !== 'all') params.set('profileId', String(profileId))
    params.set('page', '1')
    params.set('limit', '10')
    return `GET /users?${params.toString()}`
}

function adminsAtivos(usuarios: readonly User[]) {
    return usuarios.filter((usuario) => usuario.profile.role === 'ADMIN' && usuario.status === 'ACTIVE').length
}

export const Usuarios = () => {
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const [filtros, setFiltros] = useState<UserFilterValues>({ status: 'ACTIVE', profileId: 'all' })
    const [usuarios, setUsuarios] = useState(resposta.data)
    const [usuarioEmEdicao, setUsuarioEmEdicao] = useState<User | null>(null)
    const [edicaoAberta, setEdicaoAberta] = useState(false)
    const [modalAberto, setModalAberto] = useState(false)
    const [mensagem, setMensagem] = useState('')

    const usuariosFiltrados = usuarios.filter((usuario) =>
        (filtros.status === 'all' || usuario.status === filtros.status) &&
        (filtros.profileId === 'all' || usuario.profile.id === filtros.profileId)
    )

    function abrirEdicao(usuario: User) {
        setUsuarioEmEdicao(usuario)
        setEdicaoAberta(true)
    }

    function salvarEdicao(usuario: User, { payload, status }: EditarUsuarioValues): EditarUsuarioError | void {
        if (usuarios.some((item) => item.id !== usuario.id && item.email === payload.email)) return 'email-em-uso'

        const atualizado: User = {
            ...usuario,
            name: payload.name ?? usuario.name,
            email: payload.email ?? usuario.email,
            profile: perfis.find((perfil) => perfil.id === payload.profileId) ?? usuario.profile,
            status: status ?? usuario.status,
            updatedAt: new Date().toISOString(),
        }
        const novaLista = usuarios.map((item) => item.id === usuario.id ? atualizado : item)
        if (adminsAtivos(novaLista) === 0) return 'ultimo-admin'

        setUsuarios(novaLista)
        setEdicaoAberta(false)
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

            <UserFilters profiles={perfis} defaultValues={filtros} onFilter={setFiltros} />

            <p className="font-mono text-mono-sm text-muted-foreground">{montarConsulta(filtros)}</p>

            <UsersTable users={usuariosFiltrados} onEdit={abrirEdicao} />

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
                onSubmit={() => {
                    setMensagem('O cadastro de usuários ainda não está disponível. Nenhum usuário foi salvo.')
                    setModalAberto(false)
                }}
            />

            <EditarUsuarioDialog
                open={edicaoAberta}
                onOpenChange={setEdicaoAberta}
                usuario={usuarioEmEdicao}
                perfis={perfis}
                onSubmit={salvarEdicao}
            />
        </>
    )
}
