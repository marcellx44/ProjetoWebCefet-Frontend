import type { PaginationMeta, ProfileRole } from './profile'

export type UserStatus = 'ACTIVE' | 'INACTIVE'

export interface UserProfile {
    id: number
    name: string
    role: ProfileRole
}

export interface User {
    id: number
    name: string
    email: string
    status: UserStatus
    profile: UserProfile
    createdAt: string
    updatedAt: string
}

export interface CreateUserPayload {
    name: string
    email: string
    password: string
    profileId: number
}

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, 'password'>>

export interface PaginatedUsers {
    data: User[]
    meta: PaginationMeta
}
