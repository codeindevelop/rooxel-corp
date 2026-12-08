import { cn } from "@/core/utils/cn"
import { RefreshIcon } from "@/core/icons"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <RefreshIcon data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
