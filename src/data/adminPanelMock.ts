import type { PaginatedUsers } from "@/types/user"

export interface ResumoPainelAdmin {
    categories: number
    profiles: number
    permissions: number
    certificates: number
}

export const resumoPainelMock: ResumoPainelAdmin = {
    categories: 8,
    profiles: 3,
    permissions: 49,
    certificates: 24,
}

export const usuariosRecentesMock: PaginatedUsers = {
    data: [
        {
            id: 4,
            name: "Felipe Nunes",
            email: "felipe.n@email.com",
            status: "ACTIVE",
            profile: {
                id: 3,
                name: "Student",
                role: "STUDENT",
            },
            createdAt: "2026-10-20T14:30:00.000Z",
            updatedAt: "2026-10-20T14:30:00.000Z",
        },
        {
            id: 3,
            name: "André Costa",
            email: "andre.costa@email.com",
            status: "ACTIVE",
            profile: {
                id: 2,
                name: "Instructor",
                role: "INSTRUCTOR",
            },
            createdAt: "2026-10-19T11:15:00.000Z",
            updatedAt: "2026-10-19T11:15:00.000Z",
        },
        {
            id: 2,
            name: "Gabriela Melo",
            email: "gabriela.m@email.com",
            status: "INACTIVE",
            profile: {
                id: 3,
                name: "Student",
                role: "STUDENT",
            },
            createdAt: "2026-10-18T09:45:00.000Z",
            updatedAt: "2026-10-18T09:45:00.000Z",
        },
        {
            id: 1,
            name: "Júlia Martins",
            email: "julia.m@email.com",
            status: "ACTIVE",
            profile: {
                id: 2,
                name: "Instructor",
                role: "INSTRUCTOR",
            },
            createdAt: "2026-10-17T16:00:00.000Z",
            updatedAt: "2026-10-17T16:00:00.000Z",
        },
    ],
    meta: {
        total: 4,
        page: 1,
        limit: 4,
        totalPages: 1,
    },
}
