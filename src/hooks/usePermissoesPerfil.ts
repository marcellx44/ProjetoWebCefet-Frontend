import { useEffect, useState } from 'react'
import { getAuthErrorMessage } from '@/lib/authError'
import { permissionService } from '@/services/permissionService'
import { profileService } from '@/services/profileService'
import type { Permission } from '@/types/permission'
import type { Profile } from '@/types/profile'

export interface DadosPermissoesPerfil {
    perfil: Profile
    catalogo: Permission[]
    selecaoInicial: ReadonlySet<number>
}

export function usePermissoesPerfil(id: string | undefined) {
    const perfilId = Number(id)
    const idValido = Number.isSafeInteger(perfilId) && perfilId > 0
    const [dados, setDados] = useState<DadosPermissoesPerfil>()
    const [erro, setErro] = useState('')

    useEffect(() => {
        if (!idValido) return

        const controller = new AbortController()
        const { signal } = controller
        Promise.all([profileService.getById(perfilId, signal), permissionService.listAll(signal)])
            .then(([perfil, catalogo]) => {
                if (signal.aborted) return

                const nomesVinculados = new Set(perfil.permissions)
                const selecaoInicial = new Set(
                    catalogo.filter(({ name }) => nomesVinculados.has(name)).map(({ id }) => id),
                )
                if (selecaoInicial.size !== nomesVinculados.size) {
                    setErro('O catálogo mudou durante a consulta. Recarregue a página para tentar novamente.')
                    return
                }
                setDados({ perfil, catalogo, selecaoInicial })
            })
            .catch((falha: unknown) => {
                if (!signal.aborted) {
                    setErro(getAuthErrorMessage(falha, 'Não foi possível carregar as permissões do perfil.'))
                    controller.abort()
                }
            })

        return () => controller.abort()
    }, [idValido, perfilId])

    async function salvarPermissoes(permissionIds: number[]) {
        await profileService.update(perfilId, { permissionIds })
    }

    return { dados, erro, idValido, salvarPermissoes }
}
