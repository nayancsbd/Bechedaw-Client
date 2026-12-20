import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  label?: string;
  className?: string;
  fullScreen?: boolean;
}

export function PageLoader({
  label = "Loading...",
  className,
  fullScreen = false,
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-center",
        fullScreen && "min-h-[60vh]",
        className,
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]" />
      <p className="text-sm font-medium text-[#6B7280]">{label}</p>
    </div>
  );
}
