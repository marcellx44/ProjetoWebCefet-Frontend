import type { PaginatedCategories } from '@/types/category'

export const categoriasMock: PaginatedCategories = {
    data: [
        {
            id: 1,
            name: 'Backend',
            description: 'APIs, servidores e bancos',
            status: 'ACTIVE',
            createdAt: '2026-01-10T12:00:00.000Z',
            updatedAt: '2026-01-10T12:00:00.000Z',
            deletedAt: null,
        },
        {
            id: 2,
            name: 'Banco de dados',
            description: 'Modelagem e SQL',
            status: 'ACTIVE',
            createdAt: '2026-01-12T12:00:00.000Z',
            updatedAt: '2026-01-12T12:00:00.000Z',
            deletedAt: null,
        },
        {
            id: 3,
            name: 'DevOps',
            description: 'Containers e CI/CD',
            status: 'ACTIVE',
            createdAt: '2026-01-15T12:00:00.000Z',
            updatedAt: '2026-01-15T12:00:00.000Z',
            deletedAt: null,
        },
        {
            id: 4,
            name: 'Frontend',
            description: 'Interfaces web',
            status: 'ACTIVE',
            createdAt: '2026-01-18T12:00:00.000Z',
            updatedAt: '2026-01-18T12:00:00.000Z',
            deletedAt: null,
        },
        {
            id: 5,
            name: 'Mobile',
            description: 'Aplicativos móveis',
            status: 'INACTIVE',
            createdAt: '2026-01-20T12:00:00.000Z',
            updatedAt: '2026-02-05T12:00:00.000Z',
            deletedAt: null,
        },
    ],
    meta: {
        total: 5,
        page: 1,
        limit: 10,
        totalPages: 1,
    },
}
