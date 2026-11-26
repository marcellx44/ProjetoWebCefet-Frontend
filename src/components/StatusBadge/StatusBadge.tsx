import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ProfileRole, ProfileStatus } from "@/types/profile"

export type StatusBadgeValue = ProfileStatus | ProfileRole

interface StatusBadgeProps {
    status: StatusBadgeValue
    className?: string
}

interface StatusBadgeStyle {
    variant: "default" | "secondary" | "destructive" | "outline" | "success"
    dotClassName?: string
}

const statusStyles: Record<StatusBadgeValue, StatusBadgeStyle> = {
    ACTIVE: { variant: "success", dotClassName: "bg-current" },
    INACTIVE: { variant: "destructive", dotClassName: "bg-current" },
    ADMIN: { variant: "default", dotClassName: "bg-highlight" },
    INSTRUCTOR: { variant: "secondary" },
    STUDENT: { variant: "outline" },
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
    const { variant, dotClassName } = statusStyles[status]

    return (
        <Badge variant={variant} className={cn(className)}>
            {dotClassName && (
                <span aria-hidden="true" className={cn("size-1.5 rounded-full", dotClassName)} />
            )}
            {status}
        </Badge>
    )
}
