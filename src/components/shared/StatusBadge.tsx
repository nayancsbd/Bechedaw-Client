import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type KnownStatus =
  | "pending"
  | "approved"
  | "active"
  | "rejected"
  | "sold"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"
  | "unpaid"
  | "paid"
  | "failed";

interface StatusBadgeProps {
  status: KnownStatus | string;
  className?: string;
}

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]/30",
  },
  approved: {
    label: "Approved",
    className: "bg-[#CCFBF1] text-[#0F766E] border-[#0F766E]/25",
  },
  active: {
    label: "Active",
    className: "bg-[#CCFBF1] text-[#0F766E] border-[#0F766E]/25",
  },
  rejected: {
    label: "Rejected",
    className: "bg-[#FEE2E2] text-[#B91C1C] border-[#DC2626]/25",
  },
  sold: {
    label: "Sold",
    className: "bg-[#E5E7EB] text-[#374151] border-[#D1D5DB]",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-[#DBEAFE] text-[#1D4ED8] border-[#2563EB]/25",
  },
  shipped: {
    label: "Shipped",
    className: "bg-[#E0E7FF] text-[#3730A3] border-[#4F46E5]/25",
  },
  delivered: {
    label: "Delivered",
    className: "bg-[#DCFCE7] text-[#15803D] border-[#16A34A]/25",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]",
  },
  refunded: {
    label: "Refunded",
    className: "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/30",
  },
  unpaid: {
    label: "Unpaid",
    className: "bg-[#FEF3C7] text-[#B45309] border-[#D97706]/30",
  },
  paid: {
    label: "Paid",
    className: "bg-[#DCFCE7] text-[#15803D] border-[#16A34A]/25",
  },
  failed: {
    label: "Failed",
    className: "bg-[#FEE2E2] text-[#B91C1C] border-[#DC2626]/25",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const style = STATUS_STYLES[key] ?? {
    label: status,
    className: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]",
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize whitespace-nowrap",
        style.className,
        className,
      )}
    >
      {style.label}
    </Badge>
  );
}
