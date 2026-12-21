import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingDetailClient } from "@/components/listings/ListingDetailClient";
import type { ApiEnvelope, ListingItem } from "@/types/marketplace";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const metadata: Metadata = {
  title: "Listing Details | Bechedaw.com",
  description:
    "View pre-owned item photos, condition, seller ratings, and community reviews on Bechedaw.com.",
};

export const dynamic = "force-dynamic";

async function fetchInitialListing(
  id: string,
): Promise<{ listing: ListingItem | null; notFound: boolean; error: string | null }> {
  const apiUrl = (process.env.API_URL || "http://localhost:5001").replace(
    /\/+$/,
    "",
  );

  try {
    const response = await fetch(`${apiUrl}/api/listings/${id}`, {
      cache: "no-store",
    });

    if (response.status === 404 || response.status === 400) {
      return { listing: null, notFound: true, error: null };
    }

    if (!response.ok) {
      return {
        listing: null,
        notFound: false,
        error: "Could not load this listing right now. Please try again.",
      };
    }

    const payload = (await response.json()) as ApiEnvelope<ListingItem>;
    if (!payload.success || !payload.data) {
      return { listing: null, notFound: true, error: null };
    }

    return { listing: payload.data, notFound: false, error: null };
  } catch {
    return {
      listing: null,
      notFound: false,
      error: "Network error while loading this listing. Please try again.",
    };
  }
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!OBJECT_ID_REGEX.test(id)) {
    notFound();
  }

  const result = await fetchInitialListing(id);

  if (result.notFound) {
    notFound();
  }

  return (
    <ListingDetailClient
      listingId={id}
      initialListing={result.listing}
      initialError={result.error}
    />
  );
}
