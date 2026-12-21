"use client";

import { format } from "date-fns";
import {
  CheckCircle2,
  Eye,
  ListChecks,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import type {
  CategoryItem,
  ListingItem,
  PaginatedResponse,
} from "@/types/marketplace";

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "popular", label: "Most Viewed" },
];

const PAGE_LIMIT = 10;

interface AdminListingRow extends Omit<ListingItem, "seller"> {
  seller?: {
    id?: string;
    name: string;
    email?: string;
    businessName?: string;
    image?: string;
  };
}

export function AdminListingsClient() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOption, setSortOption] = useState("newest");
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [data, setData] = useState<PaginatedResponse<AdminListingRow> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [previewListing, setPreviewListing] = useState<AdminListingRow | null>(
    null,
  );
  const [statusTarget, setStatusTarget] = useState<{
    listing: AdminListingRow;
    status: "approved" | "rejected";
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminListingRow | null>(
    null,
  );
  const [featuringId, setFeaturingId] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<CategoryItem[]>("/api/admin/categories")
      .then((res) => {
        if (active && Array.isArray(res)) setCategories(res);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setAppliedSearch(value.trim());
      setPage(1);
    }, 350);
  };

  const loadListings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
        sort: sortOption,
      });
      if (appliedSearch) params.set("q", appliedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      const result = await api.get<PaginatedResponse<AdminListingRow>>(
        `/api/admin/listings?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load listings.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [appliedSearch, categoryFilter, page, sortOption, statusFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
          sort: sortOption,
        });
        if (appliedSearch) params.set("q", appliedSearch);
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (categoryFilter !== "all") params.set("category", categoryFilter);
        const result = await api.get<PaginatedResponse<AdminListingRow>>(
          `/api/admin/listings?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load listings.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [appliedSearch, categoryFilter, page, sortOption, statusFilter]);

  const handleConfirmStatus = async () => {
    if (!statusTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.patch(`/api/admin/listings/${statusTarget.listing.id}/status`, {
        status: statusTarget.status,
      });
      toast.success(
        `Listing ${statusTarget.status === "approved" ? "approved" : "rejected"}. Seller notified.`,
      );
      setStatusTarget(null);
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update listing status.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleFeature = useCallback(
    async (listing: AdminListingRow) => {
      if (featuringId) return;
      setFeaturingId(listing.id);
      try {
        await api.patch(`/api/admin/listings/${listing.id}/feature`);
        toast.success(
          listing.isFeatured
            ? "Listing removed from featured."
            : "Listing marked as featured!",
        );
        await loadListings();
      } catch (err) {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not toggle featured status.",
        );
      } finally {
        setFeaturingId(null);
      }
    },
    [featuringId, loadListings],
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.delete(`/api/admin/listings/${deleteTarget.id}`);
      toast.success("Listing removed from the marketplace.");
      setDeleteTarget(null);
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not remove listing.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const columns: DataTableColumn<AdminListingRow>[] = useMemo(
    () => [
      {
        key: "listing",
        header: "Listing",
        cell: (row) => (
          <div className="flex min-w-[230px] items-center gap-3">
            <button
              type="button"
              onClick={() => setPreviewListing(row)}
              className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]"
            >
              <Image
                src={row.images?.[0] || "/file.svg"}
                alt={row.title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="line-clamp-1 max-w-[220px] font-semibold text-[#1F2937]">
                  {row.title}
                </p>
                {row.isFeatured ? (
                  <Badge className="shrink-0 rounded-full bg-[#F59E0B] px-1.5 py-0 text-[10px] font-bold text-[#1F2937] hover:bg-[#F59E0B]">
                    Featured
                  </Badge>
                ) : null}
              </div>
              <p className="truncate text-xs text-[#6B7280]">
                {row.categoryName} · {row.seller?.businessName || row.seller?.name || "Seller"}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "price",
        header: "Price",
        cell: (row) => <PriceTag amount={row.price} size="sm" />,
      },
      {
        key: "status",
        header: "Status",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "views",
        header: "Views",
        cell: (row) => (
          <span className="text-xs font-medium text-[#4B5563]">
            {row.views}
          </span>
        ),
      },
      {
        key: "createdAt",
        header: "Created",
        cell: (row) => (
          <span className="whitespace-nowrap text-xs text-[#6B7280]">
            {format(new Date(row.createdAt), "MMM d, yyyy")}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPreviewListing(row)}
              title="Preview details"
              className="h-8 w-8 rounded-lg border-[#E5E7EB] bg-white p-0 text-[#1F2937]"
            >
              <Eye className="h-3.5 w-3.5" />
            </Button>

            {row.status !== "approved" && row.status !== "sold" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setStatusTarget({ listing: row, status: "approved" })
                }
                title="Approve listing"
                className="h-8 rounded-lg border-[#16A34A]/30 bg-white px-2 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]/50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve
              </Button>
            ) : null}

            {row.status !== "rejected" && row.status !== "sold" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setStatusTarget({ listing: row, status: "rejected" })
                }
                title="Reject listing"
                className="h-8 rounded-lg border-[#D97706]/30 bg-white px-2 text-xs font-semibold text-[#B45309] hover:bg-[#FEF3C7]/50"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </Button>
            ) : null}

            {row.status === "approved" || row.status === "active" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={featuringId === row.id}
                onClick={() => void handleToggleFeature(row)}
                title={row.isFeatured ? "Unfeature listing" : "Feature listing"}
                className={
                  row.isFeatured
                    ? "h-8 rounded-lg border-[#F59E0B] bg-[#FEF3C7] px-2 text-xs font-semibold text-[#92400E]"
                    : "h-8 rounded-lg border-[#E5E7EB] bg-white px-2 text-xs font-semibold text-[#1F2937]"
                }
              >
                <Star
                  className={
                    row.isFeatured
                      ? "h-3.5 w-3.5 fill-[#F59E0B] text-[#D97706]"
                      : "h-3.5 w-3.5"
                  }
                />
                {row.isFeatured ? "Unfeature" : "Feature"}
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(row)}
              title="Remove listing"
              className="h-8 w-8 rounded-lg border-[#DC2626]/30 bg-white p-0 text-[#DC2626] hover:bg-[#FEE2E2]/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [featuringId, handleToggleFeature],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load listings"
        message={error}
        onRetry={() => void loadListings()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Moderate submitted listings, feature top items on the home page, or
        remove inappropriate content.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search listings..."
        isLoading={isLoading}
        emptyIcon={ListChecks}
        emptyTitle="No listings found"
        emptyDescription="Try changing the search text, status, or category filters."
        page={data?.page ?? page}
        pages={data?.pages ?? 1}
        total={data?.total}
        limit={PAGE_LIMIT}
        onPageChange={(nextPage) => setPage(nextPage)}
        filters={
          <>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-36 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
                <SelectValue>
                  {(value: string | null) =>
                    STATUS_OPTIONS.find((opt) => opt.value === value)?.label ??
                    "All Statuses"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                setCategoryFilter(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
                <SelectValue>
                  {(value: string | null) => {
                    if (!value || value === "all") return "All Categories";
                    return (
                      categories.find((cat) => cat.id === value)?.name ??
                      "All Categories"
                    );
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={sortOption}
              onValueChange={(value) => {
                setSortOption(value ?? "newest");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
                <SelectValue>
                  {(value: string | null) =>
                    SORT_OPTIONS.find((opt) => opt.value === value)?.label ??
                    "Newest"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      <Dialog
        open={Boolean(previewListing)}
        onOpenChange={(open) => {
          if (!open) setPreviewListing(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Listing Preview
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B7280]">
              Review images and details before moderating.
            </DialogDescription>
          </DialogHeader>

          {previewListing ? (
            <div className="mt-3 space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {(previewListing.images ?? []).map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]"
                  >
                    <Image
                      src={url}
                      alt={`${previewListing.title} photo ${idx + 1}`}
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={previewListing.status} />
                  <ConditionBadge condition={previewListing.condition} />
                  <Badge className="rounded-full bg-[#CCFBF1] text-[11px] font-semibold text-[#0F766E]">
                    {previewListing.categoryName}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-[#1F2937]">
                  {previewListing.title}
                </h3>
                <PriceTag amount={previewListing.price} size="md" />
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#374151]">
                  {previewListing.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-4 text-xs">
                <div>
                  <span className="font-semibold text-[#6B7280]">Seller</span>
                  <p className="mt-0.5 font-semibold text-[#1F2937]">
                    {previewListing.seller?.businessName ||
                      previewListing.seller?.name ||
                      "Seller"}
                  </p>
                  {previewListing.seller?.email ? (
                    <p className="text-[#6B7280]">
                      {previewListing.seller.email}
                    </p>
                  ) : null}
                </div>
                <div>
                  <span className="font-semibold text-[#6B7280]">
                    Location & Views
                  </span>
                  <p className="mt-0.5 text-[#1F2937]">
                    {previewListing.location} · {previewListing.views} views
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          <DialogFooter className="-mx-6 -mb-6 mt-4 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewListing(null)}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setStatusTarget(null);
        }}
        title={
          statusTarget?.status === "approved"
            ? "Approve this listing?"
            : "Reject this listing?"
        }
        description={
          statusTarget
            ? statusTarget.status === "approved"
              ? `Publish "${statusTarget.listing.title}" on the public marketplace and notify the seller.`
              : `Reject "${statusTarget.listing.title}" so it stays hidden from buyers. The seller will be notified.`
            : ""
        }
        confirmLabel={
          statusTarget?.status === "approved" ? "Approve" : "Reject"
        }
        variant={statusTarget?.status === "rejected" ? "danger" : "default"}
        isLoading={isMutating}
        onConfirm={handleConfirmStatus}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setDeleteTarget(null);
        }}
        title="Remove inappropriate listing?"
        description={
          deleteTarget
            ? `Soft-delete "${deleteTarget.title}" from the marketplace? Historical order snapshots remain safe.`
            : ""
        }
        confirmLabel="Remove Listing"
        variant="danger"
        isLoading={isMutating}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
