import { Badge } from "@/components/ui/badge";
import { formatConditionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingCondition } from "@/types/marketplace";

interface ConditionBadgeProps {
  condition: ListingCondition | string;
  className?: string;
}

const CONDITION_STYLES: Record<string, string> = {
  new: "bg-[#DCFCE7] text-[#15803D] border-[#16A34A]/25",
  "like-new": "bg-[#CCFBF1] text-[#0F766E] border-[#0F766E]/25",
  used: "bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]/30",
  refurbished: "bg-[#DBEAFE] text-[#1D4ED8] border-[#2563EB]/25",
};

export function ConditionBadge({ condition, className }: ConditionBadgeProps) {
  const key = condition.toLowerCase();
  const style =
    CONDITION_STYLES[key] ?? "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]";

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        style,
        className,
      )}
    >
      {formatConditionLabel(key)}
    </Badge>
  );
}
