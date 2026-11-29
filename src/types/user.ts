import type { PaginationMeta, ProfileRole } from "@/types/profile"

export type UserStatus = "ACTIVE" | "INACTIVE"

export interface UserProfileSummary {
    id: number
    name: string
    role: ProfileRole
}

export interface User {
    id: number
    name: string
    email: string
    status: UserStatus
    profile: UserProfileSummary
    createdAt: string
    updatedAt: string
}

export interface PaginatedUsers {
    data: User[]
    meta: PaginationMeta
}
