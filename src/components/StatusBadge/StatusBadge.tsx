import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { EnrollmentStatus } from "@/types/enrollment"
import type { Certificate } from "@/types/certificate"
import type { ProfileRole, ProfileStatus } from "@/types/profile"

export type ValorStatusBadge = ProfileStatus | ProfileRole | EnrollmentStatus | Certificate["status"]

interface StatusBadgeProps {
    status: ValorStatusBadge
    className?: string
}

interface EstiloStatusBadge {
    variante: "default" | "secondary" | "destructive" | "outline" | "success"
    classePonto?: string
}

const estilosPorStatus: Record<ValorStatusBadge, EstiloStatusBadge> = {
    ACTIVE: { variante: "success", classePonto: "bg-current" },
    INACTIVE: { variante: "destructive", classePonto: "bg-current" },
    CANCELLED: { variante: "destructive", classePonto: "bg-current" },
    VALID: { variante: "success", classePonto: "bg-current" },
    REVOKED: { variante: "destructive", classePonto: "bg-current" },
    COMPLETED: { variante: "secondary" },
    ADMIN: { variante: "default", classePonto: "bg-highlight" },
    INSTRUCTOR: { variante: "secondary" },
    STUDENT: { variante: "outline" },
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
    const { variante, classePonto } = estilosPorStatus[status]

    return (
        <Badge variant={variante} className={cn(className)}>
            {classePonto && (
                <span aria-hidden="true" className={cn("size-1.5 rounded-full", classePonto)} />
            )}
            {status}
        </Badge>
    )
}
