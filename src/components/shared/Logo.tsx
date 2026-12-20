import { Tag } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  href?: string | null;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: { iconWrap: "h-7 w-7", icon: "h-3.5 w-3.5", text: "text-base" },
  md: { iconWrap: "h-9 w-9", icon: "h-4 w-4", text: "text-xl" },
  lg: { iconWrap: "h-11 w-11", icon: "h-5 w-5", text: "text-2xl" },
} as const;

export function Logo({ className, href = "/", size = "md" }: LogoProps) {
  const sizes = SIZE_CLASSES[size];

  const content = (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-lg bg-[#0F766E] text-white shadow-sm",
          sizes.iconWrap,
        )}
      >
        <Tag className={sizes.icon} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span className={cn("font-extrabold tracking-tight text-[#1F2937]", sizes.text)}>
        Bechedaw<span className="text-[#F59E0B]">.com</span>
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg">
      {content}
    </Link>
  );
}
