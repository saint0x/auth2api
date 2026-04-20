import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface GlassCardProps {
  children: ReactNode
  className?: string
}

export function GlassCard({ children, className }: GlassCardProps) {
  return (
    <div
      className={cn("overflow-hidden rounded-2xl", className)}
      style={{
        background: "rgba(16, 16, 20, 0.88)",
        border: "1px solid rgba(255, 255, 255, 0.07)",
        boxShadow:
          "0 0 0 1px rgba(0,0,0,0.3), 0 32px 80px rgba(0,0,0,0.7), 0 8px 24px rgba(0,0,0,0.4)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
      }}
    >
      <div className="p-8">{children}</div>
    </div>
  )
}
