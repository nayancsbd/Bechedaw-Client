import { ArrowLeft, Tag } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BrowseListingsClient } from "@/components/listings/BrowseListingsClient";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiEnvelope, CategoryItem } from "@/types/marketplace";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const metadata: Metadata = {
  title: "Category Listings | Bechedaw.com",
  description:
    "Browse pre-owned listings inside this category with server-side filters, sorting, and pagination.",
};

export const dynamic = "force-dynamic";

async function fetchCategoryById(id: string): Promise<CategoryItem | null> {
  const apiUrl = (process.env.API_URL || "http://localhost:5001").replace(
    /\/+$/,
    "",
  );
  try {
    const response = await fetch(`${apiUrl}/api/categories/${id}`, {
      cache: "no-store",
    });
    if (response.status === 404 || response.status === 400) {
      return null;
    }
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as ApiEnvelope<CategoryItem>;
    if (!payload.success || !payload.data) {
      return null;
    }
    return payload.data;
  } catch {
    return null;
  }
}

function CategoryListingsFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="hidden lg:block lg:w-72 lg:shrink-0">
          <Skeleton className="h-[460px] w-full rounded-xl" />
        </div>
        <div className="flex-1 space-y-5">
          <Skeleton className="h-16 w-full rounded-xl" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!OBJECT_ID_REGEX.test(id)) {
    notFound();
  }

  const category = await fetchCategoryById(id);

  if (!category) {
    notFound();
  }

  const count = category.listingCount ?? 0;

  return (
    <div>
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280] sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-[#0F766E]">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/categories"
              className="transition-colors hover:text-[#0F766E]"
            >
              Categories
            </Link>
            <span>/</span>
            <span className="font-medium text-[#1F2937]">{category.name}</span>
          </nav>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F3F4F2] sm:h-28 sm:w-40">
              <Image
                src={category.image}
                alt={category.name}
                fill
                priority
                sizes="(max-width: 640px) 100vw, 160px"
                className="object-cover"
              />
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#1F2937] sm:text-3xl">
                  {category.name}
                </h1>
                <Badge className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-3 py-0.5 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]">
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {count} active {count === 1 ? "listing" : "listings"}
                </Badge>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-[#6B7280] sm:text-base">
                {category.description}
              </p>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#0F766E] hover:underline sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All Categories
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Suspense fallback={<CategoryListingsFallback />}>
        <BrowseListingsClient
          lockedCategory={category}
          basePath={`/categories/${category.id}`}
        />
      </Suspense>
    </div>
  );
}
