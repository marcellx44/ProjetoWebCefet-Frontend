import { useState } from "react"
import { useLocation } from "react-router"
import { CircleAlert, Plus } from "lucide-react"
import { NovoUsuarioDialog } from "@/components/NovoUsuarioDialog/NovoUsuarioDialog"
import { PageHeader } from "@/components/PageHeader/PageHeader"
import { UserFilters, type UserFilterValues } from "@/components/UserFilters/UserFilters"
import { UsersTable } from "@/components/UsersTable/UsersTable"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { PaginatedUsers } from "@/types/user"

//mock
const perfis = [
    { id: 1, name: 'Administrator' },
    { id: 2, name: 'Instructor' },
    { id: 3, name: 'Student' },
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

export const Usuarios = () => {
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const [filtros, setFiltros] = useState<UserFilterValues>({ status: 'ACTIVE', profileId: 'all' })
    const [modalAberto, setModalAberto] = useState(false)
    const [mensagem, setMensagem] = useState('')

    const usuarios = resposta.data.filter((usuario) =>
        (filtros.status === 'all' || usuario.status === filtros.status) &&
        (filtros.profileId === 'all' || usuario.profile.id === filtros.profileId)
    )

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

            <UsersTable users={usuarios} />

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
        </>
    )
}
