"use client";

import { Inbox, Search, type LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  headerClassName?: string;
  cell: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  isLoading?: boolean;
  skeletonRowCount?: number;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  page?: number;
  pages?: number;
  total?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

function getPageNumbers(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const result: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) result.push("ellipsis");
  for (let p = start; p <= end; p += 1) {
    result.push(p);
  }
  if (end < total - 1) result.push("ellipsis");
  result.push(total);
  return result;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters,
  actions,
  isLoading = false,
  skeletonRowCount = 5,
  emptyIcon = Inbox,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria.",
  page = 1,
  pages = 1,
  total,
  limit = 10,
  onPageChange,
  className,
}: DataTableProps<T>) {
  const showToolbar = Boolean(onSearchChange || filters || actions);
  const showPagination = Boolean(onPageChange && pages > 1);
  const startItem =
    total === undefined || total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem =
    total === undefined || total === 0 ? 0 : Math.min(page * limit, total);
  const pageNumbers = getPageNumbers(page, pages);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm",
        className,
      )}
    >
      {showToolbar ? (
        <div className="flex flex-col gap-3 border-b border-[#E5E7EB] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            {onSearchChange ? (
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-9 rounded-lg border-[#E5E7EB] bg-white pl-9 text-sm text-[#1F2937]"
                />
              </div>
            ) : null}
            {filters ? (
              <div className="flex flex-wrap items-center gap-2">{filters}</div>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#E5E7EB] bg-[#FAFAF7] hover:bg-[#FAFAF7]">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#6B7280]",
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: skeletonRowCount }).map((_, rowIdx) => (
                <TableRow key={`skeleton-${rowIdx}`} className="border-[#E5E7EB]">
                  {columns.map((col) => (
                    <TableCell key={col.key} className="px-4 py-3.5">
                      <Skeleton className="h-4 w-full max-w-[160px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="p-6">
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyTitle}
                    description={emptyDescription}
                    className="border-0 bg-transparent py-8 shadow-none"
                  />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={rowKey(row)}
                  className="border-b border-[#E5E7EB] last:border-0 hover:bg-[#FAFAF7]/80"
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={cn("px-4 py-3.5 text-sm", col.className)}
                    >
                      {col.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {showPagination || (total !== undefined && !isLoading) ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E7EB] px-4 py-3 sm:flex-row">
          <p className="text-xs text-[#6B7280]">
            {total !== undefined ? (
              total === 0 ? (
                "0 results"
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold text-[#1F2937]">
                    {startItem}–{endItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-[#1F2937]">{total}</span>
                </>
              )
            ) : (
              `Page ${page} of ${pages}`
            )}
          </p>

          {showPagination && onPageChange ? (
            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href={`?page=${Math.max(1, page - 1)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (page > 1) onPageChange(page - 1);
                    }}
                    aria-disabled={page <= 1}
                    className={
                      page <= 1
                        ? "pointer-events-none opacity-40"
                        : "cursor-pointer rounded-lg"
                    }
                  />
                </PaginationItem>

                {pageNumbers.map((entry, idx) =>
                  entry === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${idx}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={entry}>
                      <PaginationLink
                        href={`?page=${entry}`}
                        isActive={entry === page}
                        onClick={(e) => {
                          e.preventDefault();
                          if (entry !== page) onPageChange(entry);
                        }}
                        className={
                          entry === page
                            ? "cursor-pointer rounded-lg border-[#0F766E] bg-[#0F766E] text-white hover:bg-[#115E59] hover:text-white"
                            : "cursor-pointer rounded-lg"
                        }
                      >
                        {entry}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    href={`?page=${Math.min(pages, page + 1)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (page < pages) onPageChange(page + 1);
                    }}
                    aria-disabled={page >= pages}
                    className={
                      page >= pages
                        ? "pointer-events-none opacity-40"
                        : "cursor-pointer rounded-lg"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
