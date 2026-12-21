"use client";

import { format } from "date-fns";
import {
  Eye,
  ListChecks,
  Pencil,
  PlusSquare,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ListingItem, PaginatedResponse } from "@/types/marketplace";

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

const PAGE_LIMIT = 10;

export function SellerListingsClient() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<ListingItem> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<ListingItem | null>(null);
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

  const loadListings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (appliedSearch) params.set("q", appliedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      const result = await api.get<PaginatedResponse<ListingItem>>(
        `/api/seller/listings?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load your listings.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [appliedSearch, page, statusFilter]);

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
        if (statusFilter !== "all") params.set("status", statusFilter);
        const result = await api.get<PaginatedResponse<ListingItem>>(
          `/api/seller/listings?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load your listings.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [appliedSearch, page, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/seller/listings/${deleteTarget.id}`);
      toast.success(
        "Listing deleted. Historical orders remain safe and unchanged.",
      );
      setDeleteTarget(null);
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not delete listing.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: DataTableColumn<ListingItem>[] = useMemo(
    () => [
      {
        key: "title",
        header: "Listing",
        cell: (row) => (
          <div className="flex min-w-[220px] items-center gap-3">
            <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]">
              <Image
                src={row.images?.[0] || "/file.svg"}
                alt={row.title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="line-clamp-1 max-w-[260px] font-semibold text-[#1F2937]">
                {row.title}
              </p>
              <p className="text-xs text-[#6B7280]">{row.categoryName}</p>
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
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563]">
            <Eye className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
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
        cell: (row) => {
          const isSold = row.status === "sold";
          return (
            <div className="flex items-center justify-end gap-1.5">
              {isSold ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled
                  title="Sold listings cannot be edited"
                  className="h-8 rounded-lg px-2.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </Button>
              ) : (
                <Link
                  href={`/dashboard/seller/listings/${row.id}/edit`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
                  )}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </Link>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(row)}
                className="h-8 rounded-lg border-[#DC2626]/25 bg-white px-2.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </Button>
            </div>
          );
        },
      },
    ],
    [],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load your listings"
        message={error}
        onRetry={() => void loadListings()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Manage your listings. New items and edits to approved listings are
        reviewed by an admin before appearing publicly.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search your listings..."
        isLoading={isLoading}
        emptyIcon={ListChecks}
        emptyTitle="No listings found"
        emptyDescription="Create your first pre-owned listing or adjust your filters."
        page={data?.page ?? page}
        pages={data?.pages ?? 1}
        total={data?.total}
        limit={PAGE_LIMIT}
        onPageChange={(nextPage) => setPage(nextPage)}
        filters={
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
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
        }
        actions={
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]",
            )}
          >
            <PlusSquare className="h-4 w-4" aria-hidden="true" />
            Create Listing
          </Link>
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        title="Delete this listing?"
        description={
          deleteTarget
            ? `This will remove "${deleteTarget.title}" from the public marketplace. Don't worry — this is a soft delete, so all historical orders and snapshots remain completely safe and intact. Deletion is blocked if there is a confirmed or shipped order.`
            : ""
        }
        confirmLabel="Delete Listing"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
