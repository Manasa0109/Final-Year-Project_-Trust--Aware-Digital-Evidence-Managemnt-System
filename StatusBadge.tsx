import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Clock, Shield } from "lucide-react";

type Status = "genuine" | "suspicious" | "tampered" | "pending" | "verified";

interface StatusBadgeProps {
  status: Status;
  size?: "sm" | "md" | "lg";
}

const statusConfig = {
  genuine: {
    label: "Accepted",
    icon: CheckCircle2,
    className: "status-genuine",
  },
  suspicious: {
    label: "Suspicious",
    icon: AlertTriangle,
    className: "status-suspicious",
  },
  tampered: {
    label: "Rejected",
    icon: XCircle,
    className: "status-tampered",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-muted/50 text-muted-foreground border border-border",
  },
  verified: {
    label: "Verified",
    icon: Shield,
    className: "bg-primary/20 text-primary border border-primary/30",
  },
};

const sizeClasses = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-3 py-1 text-xs",
  lg: "px-4 py-1.5 text-sm",
};

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span className={cn("status-badge", config.className, sizeClasses[size])}>
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}
