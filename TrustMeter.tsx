import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

interface TrustMeterProps {
  score: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function TrustMeter({ score, showLabel = true, size = "md", animated = true }: TrustMeterProps) {
  const getStatus = () => {
    if (score >= 70) return { label: "Genuine", color: "genuine", icon: CheckCircle2 };
    if (score >= 40) return { label: "Suspicious", color: "suspicious", icon: AlertTriangle };
    return { label: "Tampered", color: "tampered", icon: XCircle };
  };

  const status = getStatus();
  const Icon = status.icon;

  const sizeClasses = {
    sm: { track: "h-2", text: "text-sm", icon: "h-4 w-4" },
    md: { track: "h-3", text: "text-base", icon: "h-5 w-5" },
    lg: { track: "h-4", text: "text-lg", icon: "h-6 w-6" },
  };

  const colorClasses = {
    genuine: {
      fill: "gradient-genuine",
      glow: "glow-genuine",
      text: "text-trust-genuine",
    },
    suspicious: {
      fill: "gradient-suspicious",
      glow: "glow-suspicious",
      text: "text-trust-suspicious",
    },
    tampered: {
      fill: "gradient-tampered",
      glow: "glow-tampered",
      text: "text-trust-tampered",
    },
  };

  const colors = colorClasses[status.color as keyof typeof colorClasses];

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon className={cn(sizeClasses[size].icon, colors.text)} />
            <span className={cn("font-semibold", sizeClasses[size].text, colors.text)}>
              {status.label}
            </span>
          </div>
          <span className={cn("font-bold font-mono", sizeClasses[size].text, colors.text)}>
            {score}%
          </span>
        </div>
      )}
      <div className={cn("trust-meter-track", sizeClasses[size].track)}>
        <div
          className={cn(
            "trust-meter-fill",
            colors.fill,
            colors.glow,
            animated && "transition-all duration-1000 ease-out"
          )}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
