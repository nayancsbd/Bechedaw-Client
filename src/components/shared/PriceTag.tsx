import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  amount: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_STYLES = {
  sm: "text-sm font-bold",
  md: "text-lg font-extrabold",
  lg: "text-2xl font-extrabold",
} as const;

export function PriceTag({ amount, size = "md", className }: PriceTagProps) {
  return (
    <span
      className={cn(
        "tabular-nums tracking-tight text-[#0F766E]",
        SIZE_STYLES[size],
        className,
      )}
    >
      {formatBDT(amount)}
    </span>
  );
}
