"use client";

import { format } from "date-fns";
import {
  CheckCircle2,
  Clock,
  Receipt,
  RotateCcw,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import { formatBDT } from "@/lib/format";

interface TransactionRow {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  buyer?: { id: string; name: string; email: string } | null;
  seller?: { id: string; name: string; email: string } | null;
  createdAt: string;
}

interface TransactionsResponse {
  items: TransactionRow[];
  summary: {
    totalRevenue: number;
    totalRefunded: number;
    paidCount: number;
    refundedCount: number;
    pendingCount: number;
    failedCount: number;
  };
  total: number;
  page: number;
  pages: number;
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const PAGE_LIMIT = 12;

export function AdminTransactionsClient() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (appliedSearch) params.set("q", appliedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      const result = await api.get<TransactionsResponse>(
        `/api/admin/transactions?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load transactions.",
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
        const result = await api.get<TransactionsResponse>(
          `/api/admin/transactions?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load transactions.",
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

  const columns: DataTableColumn<TransactionRow>[] = useMemo(
    () => [
      {
        key: "transactionId",
        header: "Transaction ID",
        cell: (row) => (
          <span className="font-mono text-xs font-semibold text-[#1F2937]">
            {row.transactionId}
          </span>
        ),
      },
      {
        key: "orderId",
        header: "Order ID",
        cell: (row) => (
          <span
            className="font-mono text-xs text-[#6B7280]"
            title={row.orderId}
          >
            #{row.orderId.slice(-8).toUpperCase()}
          </span>
        ),
      },
      {
        key: "buyer",
        header: "Buyer",
        cell: (row) => (
          <div className="min-w-[140px] text-xs">
            <p className="font-semibold text-[#1F2937]">
              {row.buyer?.name ?? "—"}
            </p>
            <p className="truncate text-[#6B7280]">{row.buyer?.email ?? ""}</p>
          </div>
        ),
      },
      {
        key: "seller",
        header: "Seller",
        cell: (row) => (
          <div className="min-w-[140px] text-xs">
            <p className="font-semibold text-[#1F2937]">
              {row.seller?.name ?? "—"}
            </p>
            <p className="truncate text-[#6B7280]">{row.seller?.email ?? ""}</p>
          </div>
        ),
      },
      {
        key: "amount",
        header: "Amount",
        cell: (row) => <PriceTag amount={row.amount} size="sm" />,
      },
      {
        key: "method",
        header: "Method",
        cell: (row) => (
          <span className="text-xs font-semibold uppercase text-[#4B5563]">
            {row.method}
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "createdAt",
        header: "Date",
        cell: (row) => (
          <span className="whitespace-nowrap text-xs text-[#6B7280]">
            {format(new Date(row.createdAt), "MMM d, yyyy")}
          </span>
        ),
      },
    ],
    [],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load transactions"
        message={error}
        onRetry={() => void loadTransactions()}
      />
    );
  }

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#6B7280]">
        Read-only audit log of all Stripe payments and refunds. Payment statuses
        can only be updated by verified Stripe webhooks or checkout verification.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatBDT(summary?.totalRevenue ?? 0)}
          subtext="All verified paid payments"
          icon={Wallet}
          tone="success"
        />
        <StatCard
          label="Paid Transactions"
          value={summary?.paidCount ?? 0}
          subtext="Confirmed by Stripe"
          icon={CheckCircle2}
          tone="primary"
        />
        <StatCard
          label="Total Refunded"
          value={formatBDT(summary?.totalRefunded ?? 0)}
          subtext={`${summary?.refundedCount ?? 0} refunded`}
          icon={RotateCcw}
          tone="accent"
        />
        <StatCard
          label="Pending / Failed"
          value={(summary?.pendingCount ?? 0) + (summary?.failedCount ?? 0)}
          subtext={`${summary?.pendingCount ?? 0} pending · ${summary?.failedCount ?? 0} failed`}
          icon={Clock}
          tone="danger"
        />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search transaction or order ID..."
        isLoading={isLoading}
        emptyIcon={Receipt}
        emptyTitle="No transactions found"
        emptyDescription="Verified payment records will appear here."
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
            <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium">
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
      />
    </div>
  );
}
