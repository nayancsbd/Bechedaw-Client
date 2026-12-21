"use client";

import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  MapPin,
  MessageSquareText,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ListingItem } from "@/types/marketplace";

interface PublicReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  listingTitle: string;
  reviewer: {
    name: string;
    image: string;
  };
}

interface SellerReviewsResponse {
  items: PublicReviewItem[];
  trustScore: {
    avgRating: number;
    reviewCount: number;
  };
  total: number;
  page: number;
  pages: number;
}

interface ListingDetailClientProps {
  listingId: string;
  initialListing: ListingItem | null;
  initialError?: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatPostedDate(isoDate: string): { relative: string; full: string } {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return { relative: "Recently", full: "" };
  }
  return {
    relative: formatDistanceToNow(date, { addSuffix: true }),
    full: format(date, "MMM d, yyyy"),
  };
}

function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const iconClass = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            iconClass,
            star <= Math.round(rating)
              ? "fill-[#F59E0B] text-[#F59E0B]"
              : "fill-transparent text-[#D1D5DB]",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function ListingDetailClient({
  listingId,
  initialListing,
  initialError = null,
}: ListingDetailClientProps) {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, isPending: isAuthPending } = useAuth();

  const [listing, setListing] = useState<ListingItem | null>(initialListing);
  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [isRetrying, setIsRetrying] = useState(false);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [related, setRelated] = useState<ListingItem[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(Boolean(initialListing));

  const [reviewsData, setReviewsData] = useState<SellerReviewsResponse | null>(
    null,
  );
  const [reviewsLoading, setReviewsLoading] = useState(Boolean(initialListing));

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  const retryLoadListing = useCallback(async () => {
    setIsRetrying(true);
    setLoadError(null);
    try {
      const fresh = await api.get<ListingItem>(`/api/listings/${listingId}`, {
        auth: false,
      });
      setListing(fresh);
      setActiveImageIndex(0);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setLoadError(err.message);
      } else {
        setLoadError("Could not load this listing. Please try again.");
      }
    } finally {
      setIsRetrying(false);
    }
  }, [listingId]);

  useEffect(() => {
    if (!listing) return;
    let active = true;

    const loadExtras = async () => {
      setRelatedLoading(true);
      setReviewsLoading(true);

      const [relatedResult, reviewsResult] = await Promise.allSettled([
        api.get<ListingItem[]>(`/api/listings/${listing.id}/related`, {
          auth: false,
        }),
        api.get<SellerReviewsResponse>(
          `/api/reviews/seller/${listing.sellerId}?page=1&limit=3`,
          { auth: false },
        ),
      ]);

      if (!active) return;

      if (relatedResult.status === "fulfilled" && Array.isArray(relatedResult.value)) {
        setRelated(relatedResult.value);
      } else {
        setRelated([]);
      }
      setRelatedLoading(false);

      if (reviewsResult.status === "fulfilled" && reviewsResult.value) {
        setReviewsData(reviewsResult.value);
      } else {
        setReviewsData(null);
      }
      setReviewsLoading(false);
    };

    void loadExtras();
    return () => {
      active = false;
    };
  }, [listing]);

  useEffect(() => {
    if (!isAuthenticated || !listing) {
      return;
    }

    let active = true;
    const syncWishlist = async () => {
      try {
        const items = await api.get<ListingItem[]>("/api/wishlist");
        if (!active) return;
        setIsWishlisted(
          Array.isArray(items) && items.some((item) => item.id === listing.id),
        );
      } catch {
        if (!active) return;
      }
    };

    void syncWishlist();
    return () => {
      active = false;
    };
  }, [isAuthenticated, listing]);

  const handleToggleWishlist = async () => {
    if (!listing || wishlistBusy) return;

    if (!isAuthenticated) {
      toast.info("Please sign in to save items to your wishlist.");
      router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }

    const previous = isWishlisted;
    const next = !previous;
    setIsWishlisted(next);
    setWishlistBusy(true);

    try {
      if (next) {
        await api.post(`/api/wishlist/${listing.id}`);
        toast.success("Added to your wishlist.");
      } else {
        await api.delete(`/api/wishlist/${listing.id}`);
        toast.success("Removed from your wishlist.");
      }
    } catch (err) {
      setIsWishlisted(previous);
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Could not update wishlist. Please try again.";
      toast.error(message);
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleShare = async () => {
    if (!listing || typeof window === "undefined") return;
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: listing.title,
          text: `Check out "${listing.title}" on Bechedaw.com`,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Listing link copied to clipboard!");
    } catch {
      toast.error("Could not copy the link. Please copy it from the address bar.");
    }
  };

  const handleBuyNow = () => {
    if (!listing) return;
    if (!isAuthenticated) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    router.push(`/checkout/${listing.id}`);
  };

  const scrollToReviews = () => {
    const el = document.getElementById("seller-reviews");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (!listing) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load listing"
          message={loadError ?? "This listing is unavailable or could not be loaded."}
          onRetry={isRetrying ? undefined : () => void retryLoadListing()}
          retryLabel={isRetrying ? "Retrying..." : "Try Again"}
        />
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-lg border-[#E5E7EB] bg-white text-[#1F2937]",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  const images =
    listing.images && listing.images.length > 0 ? listing.images : ["/file.svg"];
  const safeIndex = Math.min(activeImageIndex, images.length - 1);
  const activeImage = images[safeIndex];

  const isAvailable =
    listing.status === "approved" || listing.status === "active";
  const isSoldOrUnavailable = !isAvailable;
  const isOwnListing = isAuthenticated && user?.id === listing.sellerId;
  const posted = formatPostedDate(listing.createdAt);

  const avgRating =
    reviewsData?.trustScore?.avgRating ?? listing.seller?.avgRating ?? 0;
  const reviewCount =
    reviewsData?.trustScore?.reviewCount ?? listing.seller?.reviewCount ?? 0;
  const sellerDisplayName = listing.seller?.businessName || listing.seller?.name || "Seller";

  const showPrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const showNextImage = () => {
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280] sm:text-sm"
      >
        <Link href="/" className="transition-colors hover:text-[#0F766E]">
          Home
        </Link>
        <span>/</span>
        <Link href="/listings" className="transition-colors hover:text-[#0F766E]">
          Listings
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${listing.categoryId}`}
          className="transition-colors hover:text-[#0F766E]"
        >
          {listing.categoryName}
        </Link>
        <span>/</span>
        <span className="max-w-[200px] truncate font-medium text-[#1F2937] sm:max-w-xs">
          {listing.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F3F4F2] shadow-sm">
            <Image
              src={activeImage}
              alt={`${listing.title} photo ${safeIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={cn(
                "object-cover transition-opacity duration-200",
                isSoldOrUnavailable && "grayscale-[30%] opacity-85",
              )}
            />

            <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
              {isSoldOrUnavailable ? (
                <StatusBadge
                  status={listing.status === "sold" ? "sold" : listing.status}
                  className="bg-[#1F2937] text-white border-[#1F2937] px-3 py-1 text-xs"
                />
              ) : null}
              {listing.isFeatured && !isSoldOrUnavailable ? (
                <Badge className="rounded-full bg-[#F59E0B] px-3 py-1 text-xs font-bold text-[#1F2937] shadow-sm hover:bg-[#F59E0B]">
                  Featured
                </Badge>
              ) : null}
            </div>

            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={showPrevImage}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F2937] shadow-sm transition-colors hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1F2937] shadow-sm transition-colors hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-[#1F2937]/75 px-2.5 py-0.5 text-xs font-medium text-white">
                  {safeIndex + 1} / {images.length}
                </span>
              </>
            ) : null}
          </div>

          {images.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  aria-current={idx === safeIndex ? "true" : undefined}
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-lg border-2 bg-[#F3F4F2] transition-all",
                    idx === safeIndex
                      ? "border-[#0F766E] ring-2 ring-[#0F766E]/25"
                      : "border-transparent opacity-75 hover:opacity-100",
                  )}
                >
                  <Image
                    src={src}
                    alt={`${listing.title} thumbnail ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 25vw, 12vw"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}

          <Card className="mt-8 rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-[#1F2937]">Description</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#374151] sm:text-base">
                {listing.description}
              </p>

              <Separator className="my-5 bg-[#E5E7EB]" />

              <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                <div>
                  <span className="block text-xs text-[#6B7280]">Category</span>
                  <Link
                    href={`/categories/${listing.categoryId}`}
                    className="mt-0.5 inline-block font-semibold text-[#0F766E] hover:underline"
                  >
                    {listing.categoryName}
                  </Link>
                </div>
                <div>
                  <span className="block text-xs text-[#6B7280]">Condition</span>
                  <div className="mt-1">
                    <ConditionBadge condition={listing.condition} />
                  </div>
                </div>
                <div>
                  <span className="block text-xs text-[#6B7280]">Location</span>
                  <span className="mt-0.5 block font-semibold text-[#1F2937]">
                    {listing.location}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#6B7280]">Posted</span>
                  <span
                    className="mt-0.5 block font-semibold text-[#1F2937]"
                    title={posted.full}
                  >
                    {posted.full || posted.relative}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/categories/${listing.categoryId}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1]/70 px-2.5 py-0.5 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1]"
                >
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {listing.categoryName}
                </Link>
                <ConditionBadge condition={listing.condition} />
                {isSoldOrUnavailable ? (
                  <StatusBadge status={listing.status} />
                ) : null}
              </div>

              <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#1F2937] sm:text-[1.75rem]">
                {listing.title}
              </h1>

              <div className="mt-4">
                <PriceTag amount={listing.price} size="lg" />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6B7280] sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  {listing.location}
                </span>
                <span
                  className="inline-flex items-center gap-1.5"
                  title={posted.full}
                >
                  <Calendar className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  {posted.relative}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  {listing.views} {listing.views === 1 ? "view" : "views"}
                </span>
              </div>

              <Separator className="my-5 bg-[#E5E7EB]" />

              <div className="space-y-3">
                {isSoldOrUnavailable ? (
                  <Button
                    type="button"
                    disabled
                    className="h-11 w-full rounded-lg bg-[#E5E7EB] text-sm font-semibold text-[#6B7280]"
                  >
                    {listing.status === "sold" ? "Sold" : "Unavailable"}
                  </Button>
                ) : isAuthPending ? (
                  <Skeleton className="h-11 w-full rounded-lg" />
                ) : isAdmin ? (
                  <p className="rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] px-3.5 py-2.5 text-xs font-medium text-[#6B7280]">
                    Admin view: purchasing is disabled for admin accounts.
                  </p>
                ) : isOwnListing ? (
                  <div className="space-y-2">
                    <Button
                      type="button"
                      disabled
                      className="h-11 w-full rounded-lg bg-[#E5E7EB] text-sm font-semibold text-[#6B7280]"
                    >
                      Your Listing
                    </Button>
                    <p className="text-center text-xs text-[#6B7280]">
                      Sellers cannot buy their own listing.
                    </p>
                  </div>
                ) : (
                  <Button
                    type="button"
                    onClick={handleBuyNow}
                    className="h-11 w-full rounded-lg bg-[#0F766E] text-sm font-bold text-white shadow-sm hover:bg-[#115E59]"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Buy Now
                  </Button>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={wishlistBusy}
                    onClick={() => void handleToggleWishlist()}
                    aria-pressed={isWishlisted}
                    className={cn(
                      "h-10 rounded-lg border-[#E5E7EB] bg-white text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
                      isWishlisted &&
                        "border-[#DC2626]/30 bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]",
                    )}
                  >
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        isWishlisted && "fill-[#DC2626] text-[#DC2626]",
                      )}
                      aria-hidden="true"
                    />
                    {isWishlisted ? "Saved" : "Save"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleShare()}
                    className="h-10 rounded-lg border-[#E5E7EB] bg-white text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#1F2937]">
                  <Store className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  Seller Information
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3.5">
                <Avatar className="h-12 w-12 border border-[#E5E7EB]">
                  <AvatarImage
                    src={listing.seller?.image || undefined}
                    alt={sellerDisplayName}
                  />
                  <AvatarFallback className="bg-[#CCFBF1] text-sm font-bold text-[#0F766E]">
                    {getInitials(sellerDisplayName)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold text-[#1F2937]">
                    {listing.seller?.name || "Verified Seller"}
                  </p>
                  {listing.seller?.businessName &&
                  listing.seller.businessName !== listing.seller.name ? (
                    <p className="truncate text-xs font-medium text-[#6B7280]">
                      {listing.seller.businessName}
                    </p>
                  ) : null}
                  <div className="mt-1 flex items-center gap-2">
                    <StarRow rating={avgRating} />
                    <span className="text-xs font-semibold text-[#1F2937]">
                      {reviewCount > 0 ? avgRating.toFixed(1) : "New"}
                    </span>
                    <span className="text-xs text-[#6B7280]">
                      ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={scrollToReviews}
                  className="h-9 w-full rounded-lg border-[#E5E7EB] bg-white text-sm font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                >
                  <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                  View Seller Reviews
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="rounded-xl border border-[#0F766E]/20 bg-[#CCFBF1]/40 p-4 text-xs leading-relaxed text-[#115E59]">
            <p className="font-semibold text-[#0F766E]">Safe Marketplace Tip</p>
            <p className="mt-1">
              Payments are processed securely via Stripe Checkout and held in
              order history with buyer review and refund support.
            </p>
          </div>
        </div>
      </div>

      <section id="seller-reviews" className="mt-14 scroll-mt-24">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Community Feedback
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1F2937]">
              Seller Reviews
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#6B7280]">
            <StarRow rating={avgRating} size="md" />
            <span className="font-bold text-[#1F2937]">
              {reviewCount > 0 ? avgRating.toFixed(1) : "0.0"}
            </span>
            <span>
              ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>

        <div className="mt-6">
          {reviewsLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Card
                  key={idx}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-5"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="mt-4 h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-4/5" />
                </Card>
              ))}
            </div>
          ) : !reviewsData || reviewsData.items.length === 0 ? (
            <EmptyState
              icon={MessageSquareText}
              title="No reviews for this seller yet"
              description="Once buyers receive their orders from this seller, their verified reviews will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {reviewsData.items.map((review) => {
                const reviewDate = formatPostedDate(review.createdAt);
                return (
                  <Card
                    key={review.id}
                    className="flex h-full flex-col rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
                  >
                    <CardContent className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-[#E5E7EB]">
                          <AvatarImage
                            src={review.reviewer.image || undefined}
                            alt={review.reviewer.name}
                          />
                          <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                            {getInitials(review.reviewer.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#1F2937]">
                            {review.reviewer.name}
                          </p>
                          <p className="text-xs text-[#6B7280]">
                            {reviewDate.full || reviewDate.relative}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <StarRow rating={review.rating} />
                      </div>

                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#374151]">
                        {review.comment}
                      </p>

                      <p className="mt-4 truncate border-t border-[#E5E7EB] pt-3 text-xs text-[#6B7280]">
                        Item:{" "}
                        <span className="font-medium text-[#1F2937]">
                          {review.listingTitle}
                        </span>
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Similar Finds
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1F2937]">
              Related Listings
            </h2>
          </div>
          <Link
            href={`/categories/${listing.categoryId}`}
            className="text-sm font-semibold text-[#0F766E] hover:underline"
          >
            View Category
          </Link>
        </div>

        <div className="mt-6">
          {relatedLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <ListingCardSkeleton key={idx} />
              ))}
            </div>
          ) : related.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="No related listings right now"
              description="Explore the full marketplace to discover more pre-owned finds."
              action={
                <Link
                  href="/listings"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "rounded-lg border-[#E5E7EB] bg-white text-[#1F2937]",
                  )}
                >
                  Browse All Listings
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
