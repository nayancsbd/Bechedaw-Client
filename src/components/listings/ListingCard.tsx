import { MapPin, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { PriceTag } from "@/components/shared/PriceTag";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ListingItem } from "@/types/marketplace";

interface ListingCardProps {
  listing: Pick<
    ListingItem,
    | "id"
    | "title"
    | "description"
    | "images"
    | "price"
    | "categoryName"
    | "condition"
    | "location"
    | "isFeatured"
  >;
  className?: string;
}

export function ListingCard({ listing, className }: ListingCardProps) {
  const imageSrc = listing.images?.[0] || "/file.svg";

  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white py-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F2]">
        <Image
          src={imageSrc}
          alt={listing.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {listing.isFeatured ? (
          <span className="absolute left-3 top-3 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[11px] font-bold text-[#1F2937] shadow-sm">
            Featured
          </span>
        ) : null}
      </div>

      <CardContent className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 truncate text-xs font-medium text-[#6B7280]">
            <Tag className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
            <span className="truncate">{listing.categoryName}</span>
          </span>
          <ConditionBadge condition={listing.condition} />
        </div>

        <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-[#1F2937]">
          {listing.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-[#6B7280]">
          {listing.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <PriceTag amount={listing.price} size="md" />
            <span className="inline-flex items-center gap-1 truncate text-xs text-[#6B7280]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{listing.location}</span>
            </span>
          </div>

          <Link
            href={`/listings/${listing.id}`}
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 w-full rounded-lg bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#115E59]",
            )}
          >
            View Details
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
