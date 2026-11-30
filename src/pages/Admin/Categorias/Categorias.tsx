import { Plus } from 'lucide-react'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Button } from '@/components/ui/button'

export const Categorias = () => {
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')

    return (
        <PageHeader
            rota={rota}
            titulo="Categorias"
            descricao="Categoria inativa impede criar ou publicar cursos nela."
            acao={
                <Button type="button">
                    <Plus className="size-[18px]" />
                    Nova categoria
                </Button>
            }
        />
    )
}
