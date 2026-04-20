import * as React from "react"
import { cn } from "@/lib/utils"

interface InputProps extends React.ComponentProps<"input"> {
  label?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, id, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-[13px] font-medium text-foreground/70"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        ref={ref}
        className={cn(
          "h-10 w-full rounded-lg border border-border bg-white/[0.04] px-3 text-sm text-foreground",
          "placeholder:text-muted-foreground/50",
          "transition-colors duration-150",
          "focus:outline-none focus:border-white/20 focus:bg-white/[0.06]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  ),
)
Input.displayName = "Input"

export { Input }
