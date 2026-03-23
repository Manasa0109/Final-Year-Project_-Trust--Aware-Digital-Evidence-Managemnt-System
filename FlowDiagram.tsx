import { Upload, Brain, Shield, Lock, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: Upload,
    label: "Upload",
    description: "Submit image for checking",
  },
  {
    icon: Brain,
    label: "AI Analysis",
    description: "Deep learning classification",
  },
  {
    icon: Shield,
    label: "Result",
    description: "Authenticity assessment",
  },
  {
    icon: Lock,
    label: "Secure Vault",
    description: "Encrypted storage",
  },
  {
    icon: FileSearch,
    label: "Forensic Log",
    description: "Chain of custody",
  },
];

export function FlowDiagram() {
  return (
    <div className="relative w-full py-8">
      {/* Connection Line */}
      <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent hidden lg:block" />

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-4 relative">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <div
              key={step.label}
              className="flex flex-col items-center text-center group"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Icon Container */}
              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-2xl glass-card flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Step number */}
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {index + 1}
                </div>
              </div>

              <h3 className="font-semibold text-foreground mb-1">{step.label}</h3>
              <p className="text-xs text-muted-foreground max-w-[120px]">{step.description}</p>

              {/* Arrow (hidden on mobile, shown on desktop between items) */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute left-full top-1/2 -translate-y-1/2 w-8">
                  <svg
                    className="w-full h-4 text-primary/50 animate-flow"
                    viewBox="0 0 24 8"
                    fill="none"
                  >
                    <path
                      d="M0 4H20M20 4L16 1M20 4L16 7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
