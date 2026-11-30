import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { UserStatus } from '@/types/user'

export interface UserFilterProfile {
  id: number
  name: string
}

export interface UserFilterValues {
  status: UserStatus | 'all'
  profileId: number | 'all'
}

interface UserFiltersProps {
  profiles: readonly UserFilterProfile[]
  defaultValues?: UserFilterValues
  onFilter: (filters: UserFilterValues) => void
}

const statusOptions: readonly { value: UserFilterValues['status']; label: string }[] = [
  { value: 'all', label: 'todos' },
  { value: 'ACTIVE', label: 'ACTIVE' },
  { value: 'INACTIVE', label: 'INACTIVE' },
]

export function UserFilters({ profiles, defaultValues, onFilter }: UserFiltersProps) {
  const statusId = useId()
  const profileId = useId()
  const [status, setStatus] = useState<UserFilterValues['status']>(defaultValues?.status ?? 'all')
  const [profile, setProfile] = useState<UserFilterValues['profileId']>(defaultValues?.profileId ?? 'all')

  return (
    <section aria-label="Filtros de usuários" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <div>
        <label className="sr-only" htmlFor={statusId}>Status</label>
        <Select<UserFilterValues['status']> value={status} onValueChange={(value) => setStatus(value ?? 'all')}>
          <SelectTrigger id={statusId} className="h-11 bg-card px-4 text-body-md">
            <SelectValue>
              {(value) => `Status: ${statusOptions.find((option) => option.value === value)?.label ?? 'todos'}`}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="sr-only" htmlFor={profileId}>Perfil</label>
        <Select<UserFilterValues['profileId']> value={profile} onValueChange={(value) => setProfile(value ?? 'all')}>
          <SelectTrigger id={profileId} className="h-11 bg-card px-4 text-body-md">
            <SelectValue>
              {(value) => `Perfil: ${profiles.find((option) => option.id === value)?.name ?? 'todos'}`}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">todos</SelectItem>
            {profiles.map((option) => (
              <SelectItem key={option.id} value={option.id}>{option.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="button" variant="outline" className="min-w-0 bg-card" onClick={() => onFilter({ status, profileId: profile })}>
        Filtrar
      </Button>
    </section>
  )
}
