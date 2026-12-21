"use client";

import { format } from "date-fns";
import { MessageSquareText, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/marketplace";

interface AdminReviewRow {
  id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  rating: number;
  comment: string;
  reviewer: { id: string; name: string; email: string } | null;
  seller: {
    id: string;
    name: string;
    email: string;
    businessName: string;
  } | null;
  createdAt: string;
}

const RATING_OPTIONS = [
  { value: "all", label: "All Ratings" },
  { value: "5", label: "5 Stars" },
  { value: "4", label: "4 Stars" },
  { value: "3", label: "3 Stars" },
  { value: "2", label: "2 Stars" },
  { value: "1", label: "1 Star" },
];

const PAGE_LIMIT = 12;

export function AdminReviewsClient() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<AdminReviewRow> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminReviewRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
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

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (appliedSearch) params.set("q", appliedSearch);
      if (ratingFilter !== "all") params.set("rating", ratingFilter);
      const result = await api.get<PaginatedResponse<AdminReviewRow>>(
        `/api/admin/reviews?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load reviews.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [appliedSearch, page, ratingFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        });
        if (appliedSearch) params.set("q", appliedSearch);
        if (ratingFilter !== "all") params.set("rating", ratingFilter);
        const result = await api.get<PaginatedResponse<AdminReviewRow>>(
          `/api/admin/reviews?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load reviews.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [appliedSearch, page, ratingFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/admin/reviews/${deleteTarget.id}`);
      toast.success("Review removed.");
      setDeleteTarget(null);
      await loadReviews();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not remove review.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: DataTableColumn<AdminReviewRow>[] = useMemo(
    () => [
      {
        key: "reviewer",
        header: "Reviewer",
        cell: (row) => (
          <div className="min-w-[140px] text-xs">
            <p className="font-semibold text-[#1F2937]">
              {row.reviewer?.name ?? "Buyer"}
            </p>
            <p className="truncate text-[#6B7280]">
              {row.reviewer?.email ?? ""}
            </p>
          </div>
        ),
      },
      {
        key: "item",
        header: "Listing & Seller",
        cell: (row) => (
          <div className="min-w-[180px] text-xs">
            <p className="line-clamp-1 max-w-[220px] font-semibold text-[#1F2937]">
              {row.listingTitle}
            </p>
            <p className="truncate text-[#6B7280]">
              Seller: {row.seller?.businessName || row.seller?.name || "Seller"}
            </p>
          </div>
        ),
      },
      {
        key: "rating",
        header: "Rating",
        cell: (row) => (
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  "h-3.5 w-3.5",
                  star <= row.rating
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "fill-transparent text-[#D1D5DB]",
                )}
              />
            ))}
          </div>
        ),
      },
      {
        key: "comment",
        header: "Comment",
        cell: (row) => (
          <p className="max-w-[280px] whitespace-normal text-xs leading-relaxed text-[#374151]">
            {row.comment}
          </p>
        ),
      },
      {
        key: "date",
        header: "Date",
        cell: (row) => (
          <span className="whitespace-nowrap text-xs text-[#6B7280]">
            {format(new Date(row.createdAt), "MMM d, yyyy")}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Action",
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDeleteTarget(row)}
            className="h-8 rounded-lg border-[#DC2626]/30 bg-white px-2.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </Button>
        ),
      },
    ],
    [],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load reviews"
        message={error}
        onRetry={() => void loadReviews()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Moderate community feedback and remove abusive or policy-violating
        reviews.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search review text..."
        isLoading={isLoading}
        emptyIcon={MessageSquareText}
        emptyTitle="No reviews found"
        emptyDescription="Buyer reviews will appear here once delivered orders are rated."
        page={data?.page ?? page}
        pages={data?.pages ?? 1}
        total={data?.total}
        limit={PAGE_LIMIT}
        onPageChange={(nextPage) => setPage(nextPage)}
        filters={
          <Select
            value={ratingFilter}
            onValueChange={(value) => {
              setRatingFilter(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-36 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium">
              <SelectValue>
                {(value: string | null) =>
                  RATING_OPTIONS.find((opt) => opt.value === value)?.label ??
                  "All Ratings"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="start" alignItemWithTrigger={false}>
              {RATING_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        title="Remove this review?"
        description={
          deleteTarget
            ? `Permanently delete the ${deleteTarget.rating}-star review by ${deleteTarget.reviewer?.name ?? "this buyer"} on "${deleteTarget.listingTitle}"?`
            : ""
        }
        confirmLabel="Remove Review"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
