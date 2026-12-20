import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "success" | "info" | "danger";
  className?: string;
}

const TONE_STYLES = {
  primary: "bg-[#CCFBF1] text-[#0F766E]",
  accent: "bg-[#F59E0B]/15 text-[#B45309]",
  success: "bg-[#16A34A]/15 text-[#15803D]",
  info: "bg-[#2563EB]/15 text-[#1D4ED8]",
  danger: "bg-[#DC2626]/15 text-[#B91C1C]",
} as const;

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "primary",
  className,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "rounded-xl border border-[#E5E7EB] bg-white py-0 shadow-sm transition-transform duration-200 hover:-translate-y-0.5",
        className,
      )}
    >
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">
            {label}
          </p>
          <p className="mt-1.5 truncate text-2xl font-bold tracking-tight text-[#1F2937]">
            {value}
          </p>
          {subtext ? (
            <p className="mt-1 text-xs text-[#6B7280]">{subtext}</p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            TONE_STYLES[tone],
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}
