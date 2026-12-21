"use client";

import { format } from "date-fns";
import {
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  ShieldAlert,
  Store,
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
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, ApiClientError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { PaginatedResponse, SellerStatus } from "@/types/marketplace";

interface SellerRow {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  sellerStatus: SellerStatus | null;
  businessName: string;
  businessDescription: string;
  isBanned: boolean;
  listingCount: number;
  salesCount: number;
  totalRevenue: number;
  createdAt: string;
}

interface SellerApplicationRow {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  reviewedAt?: string;
  createdAt: string;
  applicant?: {
    id: string;
    name: string;
    email: string;
    image: string;
    isBanned: boolean;
  } | null;
}

interface SellerDetailResponse {
  seller: {
    id: string;
    name: string;
    email: string;
    image: string;
    phone: string;
    address: string;
    sellerStatus: SellerStatus | null;
    businessName: string;
    businessDescription: string;
    isBanned: boolean;
    createdAt: string;
  };
  application: {
    id: string;
    businessName: string;
    nidOrDocument: string;
    status: SellerStatus;
    createdAt: string;
  } | null;
  listings: Array<{
    id: string;
    title: string;
    price: number;
    status: string;
    isFeatured: boolean;
    views: number;
    images: string[];
    createdAt: string;
  }>;
  sales: Array<{
    id: string;
    listingId: string;
    listingTitle: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const PAGE_LIMIT = 10;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminSellersClient() {
  const [activeTab, setActiveTab] = useState("applications");

  const [appStatusFilter, setAppStatusFilter] = useState("pending");
  const [appPage, setAppPage] = useState(1);
  const [appsData, setAppsData] =
    useState<PaginatedResponse<SellerApplicationRow> | null>(null);
  const [appsLoading, setAppsLoading] = useState(true);
  const [appsError, setAppsError] = useState<string | null>(null);

  const [sellerSearchInput, setSellerSearchInput] = useState("");
  const [sellerAppliedSearch, setSellerAppliedSearch] = useState("");
  const [sellerStatusFilter, setSellerStatusFilter] = useState("all");
  const [sellerPage, setSellerPage] = useState(1);
  const [sellersData, setSellersData] =
    useState<PaginatedResponse<SellerRow> | null>(null);
  const [sellersLoading, setSellersLoading] = useState(true);
  const [sellersError, setSellersError] = useState<string | null>(null);

  const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] =
    useState<SellerApplicationRow | null>(null);
  const [rejectTarget, setRejectTarget] =
    useState<SellerApplicationRow | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<SellerRow | null>(null);
  const [banOnSuspend, setBanOnSuspend] = useState(false);
  const [unsuspendTarget, setUnsuspendTarget] = useState<SellerRow | null>(
    null,
  );
  const [isMutating, setIsMutating] = useState(false);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<SellerDetailResponse | null>(
    null,
  );

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSellerSearchChange = (value: string) => {
    setSellerSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSellerAppliedSearch(value.trim());
      setSellerPage(1);
    }, 350);
  };

  const loadApplications = useCallback(async () => {
    setAppsLoading(true);
    setAppsError(null);
    try {
      const params = new URLSearchParams({
        page: String(appPage),
        limit: String(PAGE_LIMIT),
      });
      if (appStatusFilter !== "all") params.set("status", appStatusFilter);
      const result = await api.get<PaginatedResponse<SellerApplicationRow>>(
        `/api/admin/seller-applications?${params.toString()}`,
      );
      setAppsData(result);
    } catch (err) {
      setAppsError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load seller applications.",
      );
    } finally {
      setAppsLoading(false);
    }
  }, [appPage, appStatusFilter]);

  const loadSellers = useCallback(async () => {
    setSellersLoading(true);
    setSellersError(null);
    try {
      const params = new URLSearchParams({
        page: String(sellerPage),
        limit: String(PAGE_LIMIT),
      });
      if (sellerAppliedSearch) params.set("q", sellerAppliedSearch);
      if (sellerStatusFilter !== "all") {
        params.set("sellerStatus", sellerStatusFilter);
      }
      const result = await api.get<PaginatedResponse<SellerRow>>(
        `/api/admin/sellers?${params.toString()}`,
      );
      setSellersData(result);
    } catch (err) {
      setSellersError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load sellers.",
      );
    } finally {
      setSellersLoading(false);
    }
  }, [sellerAppliedSearch, sellerPage, sellerStatusFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setAppsLoading(true);
      setAppsError(null);
      try {
        const params = new URLSearchParams({
          page: String(appPage),
          limit: String(PAGE_LIMIT),
        });
        if (appStatusFilter !== "all") params.set("status", appStatusFilter);
        const result = await api.get<PaginatedResponse<SellerApplicationRow>>(
          `/api/admin/seller-applications?${params.toString()}`,
        );
        if (active) setAppsData(result);
      } catch (err) {
        if (!active) return;
        setAppsError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load seller applications.",
        );
      } finally {
        if (active) setAppsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [appPage, appStatusFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setSellersLoading(true);
      setSellersError(null);
      try {
        const params = new URLSearchParams({
          page: String(sellerPage),
          limit: String(PAGE_LIMIT),
        });
        if (sellerAppliedSearch) params.set("q", sellerAppliedSearch);
        if (sellerStatusFilter !== "all") {
          params.set("sellerStatus", sellerStatusFilter);
        }
        const result = await api.get<PaginatedResponse<SellerRow>>(
          `/api/admin/sellers?${params.toString()}`,
        );
        if (active) setSellersData(result);
      } catch (err) {
        if (!active) return;
        setSellersError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load sellers.",
        );
      } finally {
        if (active) setSellersLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [sellerAppliedSearch, sellerPage, sellerStatusFilter]);

  const handleOpenDetail = async (row: SellerRow) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const result = await api.get<SellerDetailResponse>(
        `/api/admin/sellers/${row.id}`,
      );
      setDetailData(result);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not load seller details.",
      );
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!approveTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.patch(
        `/api/admin/seller-applications/${approveTarget.id}/approve`,
      );
      toast.success(
        `Approved "${approveTarget.businessName}". Seller has been notified.`,
      );
      setApproveTarget(null);
      await Promise.all([loadApplications(), loadSellers()]);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not approve application.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.patch(
        `/api/admin/seller-applications/${rejectTarget.id}/reject`,
        {},
      );
      toast.success(`Rejected application for "${rejectTarget.businessName}".`);
      setRejectTarget(null);
      await Promise.all([loadApplications(), loadSellers()]);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not reject application.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleSuspend = async () => {
    if (!suspendTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.patch(`/api/admin/sellers/${suspendTarget.id}/suspend`, {
        ban: banOnSuspend,
      });
      toast.success(
        banOnSuspend
          ? `Suspended and banned ${suspendTarget.name}.`
          : `Suspended seller ${suspendTarget.name}.`,
      );
      setSuspendTarget(null);
      setBanOnSuspend(false);
      await loadSellers();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not suspend seller.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleUnsuspend = async () => {
    if (!unsuspendTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.patch(`/api/admin/sellers/${unsuspendTarget.id}/unsuspend`);
      toast.success(`Restored seller status for ${unsuspendTarget.name}.`);
      setUnsuspendTarget(null);
      await loadSellers();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not unsuspend seller.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const sellerColumns: DataTableColumn<SellerRow>[] = useMemo(
    () => [
      {
        key: "seller",
        header: "Seller",
        cell: (row) => (
          <div className="flex min-w-[220px] items-center gap-3">
            <Avatar className="h-9 w-9 border border-[#E5E7EB]">
              <AvatarImage src={row.image || undefined} alt={row.name} />
              <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                {getInitials(row.businessName || row.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#1F2937]">
                {row.businessName || row.name}
              </p>
              <p className="truncate text-xs text-[#6B7280]">{row.email}</p>
            </div>
          </div>
        ),
      },
      {
        key: "status",
        header: "Status",
        cell: (row) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={row.sellerStatus ?? "pending"} />
            {row.isBanned ? (
              <Badge className="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C]">
                Banned
              </Badge>
            ) : null}
          </div>
        ),
      },
      {
        key: "listings",
        header: "Listings",
        cell: (row) => (
          <span className="text-sm font-medium text-[#1F2937]">
            {row.listingCount}
          </span>
        ),
      },
      {
        key: "sales",
        header: "Sales",
        cell: (row) => (
          <span className="text-sm font-medium text-[#1F2937]">
            {row.salesCount}
          </span>
        ),
      },
      {
        key: "revenue",
        header: "Revenue",
        cell: (row) => (
          <span className="text-sm font-semibold text-[#0F766E]">
            {formatBDT(row.totalRevenue)}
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
              onClick={() => void handleOpenDetail(row)}
              className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937]"
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </Button>

            {row.sellerStatus === "approved" && !row.isBanned ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setBanOnSuspend(false);
                  setSuspendTarget(row);
                }}
                className="h-8 rounded-lg border-[#DC2626]/30 bg-white px-2.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Suspend
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setUnsuspendTarget(row)}
                className="h-8 rounded-lg border-[#16A34A]/30 bg-white px-2.5 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]/50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Unsuspend
              </Button>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <p className="text-sm text-[#6B7280]">
        Review incoming seller verification applications and manage approved
        marketplace sellers.
      </p>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="border border-[#E5E7EB] bg-white">
          <TabsTrigger value="applications" className="text-xs font-semibold">
            Applications Review
          </TabsTrigger>
          <TabsTrigger value="sellers" className="text-xs font-semibold">
            All Sellers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Select
              value={appStatusFilter}
              onValueChange={(value) => {
                setAppStatusFilter(value ?? "all");
                setAppPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-44 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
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
          </div>

          {appsLoading ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-52 rounded-xl" />
              ))}
            </div>
          ) : appsError ? (
            <ErrorState
              title="Could not load applications"
              message={appsError}
              onRetry={() => void loadApplications()}
            />
          ) : (appsData?.items ?? []).length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No seller applications found"
              description="Applications matching this status filter will appear here for review."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {(appsData?.items ?? []).map((app) => (
                <Card
                  key={app.id}
                  className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
                >
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setDocPreviewUrl(app.nidOrDocument)}
                      className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2] sm:h-32 sm:w-40"
                    >
                      <Image
                        src={app.nidOrDocument || "/file.svg"}
                        alt={`NID document for ${app.businessName}`}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                      <span className="absolute bottom-2 left-2 rounded-full bg-[#1F2937]/75 px-2 py-0.5 text-[10px] font-medium text-white">
                        Preview Document
                      </span>
                    </button>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-[#1F2937]">
                            {app.businessName}
                          </h3>
                          <p className="truncate text-xs text-[#6B7280]">
                            {app.applicant?.name ?? "Applicant"} ·{" "}
                            {app.applicant?.email ?? ""}
                          </p>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                        {app.businessDescription}
                      </p>

                      <p className="mt-2 text-[11px] text-[#6B7280]">
                        Submitted {format(new Date(app.createdAt), "MMM d, yyyy")}
                      </p>

                      {app.status === "pending" ? (
                        <div className="mt-auto flex flex-wrap gap-2 pt-3">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setApproveTarget(app)}
                            className="h-8 rounded-lg bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setRejectTarget(app)}
                            className="h-8 rounded-lg border-[#DC2626]/30 bg-white px-3 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sellers" className="mt-4">
          {sellersError && !sellersLoading ? (
            <ErrorState
              title="Could not load sellers"
              message={sellersError}
              onRetry={() => void loadSellers()}
            />
          ) : (
            <DataTable
              columns={sellerColumns}
              rows={sellersData?.items ?? []}
              rowKey={(row) => row.id}
              searchValue={sellerSearchInput}
              onSearchChange={handleSellerSearchChange}
              searchPlaceholder="Search sellers..."
              isLoading={sellersLoading}
              emptyIcon={Store}
              emptyTitle="No sellers found"
              emptyDescription="Try adjusting your search or seller status filter."
              page={sellersData?.page ?? sellerPage}
              pages={sellersData?.pages ?? 1}
              total={sellersData?.total}
              limit={PAGE_LIMIT}
              onPageChange={(nextPage) => setSellerPage(nextPage)}
              filters={
                <Select
                  value={sellerStatusFilter}
                  onValueChange={(value) => {
                    setSellerStatusFilter(value ?? "all");
                    setSellerPage(1);
                  }}
                >
                  <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
                    <SelectValue>
                      {(value: string | null) =>
                        STATUS_OPTIONS.find((opt) => opt.value === value)
                          ?.label ?? "All Statuses"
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
          )}
        </TabsContent>
      </Tabs>

      <Dialog
        open={Boolean(docPreviewUrl)}
        onOpenChange={(open) => {
          if (!open) setDocPreviewUrl(null);
        }}
      >
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-5 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[#1F2937]">
              Verification Document Preview
            </DialogTitle>
          </DialogHeader>
          {docPreviewUrl ? (
            <div className="relative mt-2 aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
              <Image
                src={docPreviewUrl}
                alt="Seller verification document"
                fill
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-contain"
              />
            </div>
          ) : null}
          <DialogFooter className="-mx-5 -mb-5 mt-3 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDocPreviewUrl(null)}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Seller Details
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B7280]">
              Business profile, listings, and sales history.
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
            </div>
          ) : detailData ? (
            <div className="mt-3 space-y-5">
              <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-bold text-[#1F2937]">
                      {detailData.seller.businessName || detailData.seller.name}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {detailData.seller.name} · {detailData.seller.email}
                    </p>
                  </div>
                  <StatusBadge
                    status={detailData.seller.sellerStatus ?? "pending"}
                  />
                </div>
                {detailData.seller.businessDescription ? (
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                    {detailData.seller.businessDescription}
                  </p>
                ) : null}
              </div>

              <Tabs defaultValue="listings">
                <TabsList className="border border-[#E5E7EB] bg-white">
                  <TabsTrigger value="listings" className="text-xs font-semibold">
                    Listings ({detailData.listings.length})
                  </TabsTrigger>
                  <TabsTrigger value="sales" className="text-xs font-semibold">
                    Sales ({detailData.sales.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="listings" className="mt-3">
                  {detailData.listings.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#FAFAF7] p-4 text-center text-xs text-[#6B7280]">
                      No listings yet.
                    </p>
                  ) : (
                    <ul className="max-h-60 divide-y divide-[#E5E7EB] overflow-y-auto rounded-lg border border-[#E5E7EB]">
                      {detailData.listings.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#1F2937]">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#6B7280]">
                              {item.views} views ·{" "}
                              {format(new Date(item.createdAt), "MMM d, yyyy")}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <PriceTag amount={item.price} size="sm" />
                            <StatusBadge status={item.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>

                <TabsContent value="sales" className="mt-3">
                  {detailData.sales.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#FAFAF7] p-4 text-center text-xs text-[#6B7280]">
                      No sales yet.
                    </p>
                  ) : (
                    <ul className="max-h-60 divide-y divide-[#E5E7EB] overflow-y-auto rounded-lg border border-[#E5E7EB]">
                      {detailData.sales.map((sale) => (
                        <li
                          key={sale.id}
                          className="flex items-center justify-between gap-3 p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#1F2937]">
                              {sale.listingTitle}
                            </p>
                            <p className="font-mono text-[11px] text-[#6B7280]">
                              #{sale.id.slice(-8).toUpperCase()} ·{" "}
                              {format(new Date(sale.createdAt), "MMM d, yyyy")}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <PriceTag amount={sale.amount} size="sm" />
                            <StatusBadge status={sale.paymentStatus} />
                            <StatusBadge status={sale.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          ) : null}

          <DialogFooter className="-mx-6 -mb-6 mt-4 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailOpen(false)}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setApproveTarget(null);
        }}
        title="Approve seller application?"
        description={
          approveTarget
            ? `Approve "${approveTarget.businessName}"? The user will immediately gain seller dashboard access and receive a notification.`
            : ""
        }
        confirmLabel="Approve Seller"
        isLoading={isMutating}
        onConfirm={handleApprove}
      />

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setRejectTarget(null);
        }}
        title="Reject seller application?"
        description={
          rejectTarget
            ? `Reject "${rejectTarget.businessName}"? The user's role will revert to buyer and they will be notified.`
            : ""
        }
        confirmLabel="Reject Application"
        variant="danger"
        isLoading={isMutating}
        onConfirm={handleReject}
      />

      <Dialog
        open={Boolean(suspendTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setSuspendTarget(null);
        }}
      >
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Suspend Seller
            </DialogTitle>
            <DialogDescription className="text-sm text-[#6B7280]">
              {suspendTarget
                ? `Suspending ${suspendTarget.businessName || suspendTarget.name} will revoke seller access and set their status to rejected.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-3 text-xs font-medium text-[#1F2937]">
            <Checkbox
              checked={banOnSuspend}
              onCheckedChange={(checked) => setBanOnSuspend(Boolean(checked))}
            />
            <span>Also ban account and revoke active sessions</span>
          </label>

          <DialogFooter className="-mx-6 -mb-6 mt-4 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
            <Button
              type="button"
              variant="outline"
              disabled={isMutating}
              onClick={() => setSuspendTarget(null)}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isMutating}
              onClick={() => void handleSuspend()}
              className="h-9 rounded-lg bg-[#DC2626] text-white hover:bg-[#B91C1C]"
            >
              {isMutating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Suspend Seller
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(unsuspendTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setUnsuspendTarget(null);
        }}
        title="Unsuspend seller?"
        description={
          unsuspendTarget
            ? `Restore approved seller access for ${unsuspendTarget.businessName || unsuspendTarget.name}?`
            : ""
        }
        confirmLabel="Unsuspend Seller"
        isLoading={isMutating}
        onConfirm={handleUnsuspend}
      />
    </div>
  );
}
