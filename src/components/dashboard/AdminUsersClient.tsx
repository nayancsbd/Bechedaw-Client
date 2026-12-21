"use client";

import { format } from "date-fns";
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Separator } from "@/components/ui/separator";
import { api, ApiClientError } from "@/lib/api";
import type {
  PaginatedResponse,
  SellerStatus,
  UserRole,
} from "@/types/marketplace";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  sellerStatus?: SellerStatus | null;
  businessName?: string;
  isBanned: boolean;
  createdAt: string;
}

interface AdminUserOrder {
  id: string;
  listingId: string;
  listingTitle: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface AdminUserDetailResponse {
  user: AdminUserRow;
  orders: AdminUserOrder[];
}

const ROLE_OPTIONS = [
  { value: "all", label: "All Roles" },
  { value: "user", label: "Buyer (User)" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
];

const PAGE_LIMIT = 10;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminUsersClient() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<AdminUserRow> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<AdminUserDetailResponse | null>(
    null,
  );

  const [banTarget, setBanTarget] = useState<AdminUserRow | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<AdminUserRow | null>(null);
  const [isMutating, setIsMutating] = useState(false);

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

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (appliedSearch) params.set("q", appliedSearch);
      if (roleFilter !== "all") params.set("role", roleFilter);
      const result = await api.get<PaginatedResponse<AdminUserRow>>(
        `/api/admin/users?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load users.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [appliedSearch, page, roleFilter]);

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
        if (roleFilter !== "all") params.set("role", roleFilter);
        const result = await api.get<PaginatedResponse<AdminUserRow>>(
          `/api/admin/users?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Could not load users.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [appliedSearch, page, roleFilter]);

  const handleOpenDetail = async (row: AdminUserRow) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const result = await api.get<AdminUserDetailResponse>(
        `/api/admin/users/${row.id}`,
      );
      setDetailData(result);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not load user details.",
      );
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmBanToggle = async () => {
    if (!banTarget || isMutating) return;
    setIsMutating(true);
    try {
      if (banTarget.isBanned) {
        await api.patch(`/api/admin/users/${banTarget.id}/unban`);
        toast.success(`${banTarget.name} has been unbanned.`);
      } else {
        await api.patch(`/api/admin/users/${banTarget.id}/ban`);
        toast.success(
          `${banTarget.name} has been banned and active sessions revoked.`,
        );
      }
      setBanTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update ban status.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmPromote = async () => {
    if (!promoteTarget || isMutating) return;
    setIsMutating(true);
    try {
      await api.patch(`/api/admin/users/${promoteTarget.id}/promote-seller`);
      toast.success(`${promoteTarget.name} has been promoted to seller.`);
      setPromoteTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not promote user to seller.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const columns: DataTableColumn<AdminUserRow>[] = useMemo(
    () => [
      {
        key: "user",
        header: "User",
        cell: (row) => (
          <div className="flex min-w-[220px] items-center gap-3">
            <Avatar className="h-9 w-9 border border-[#E5E7EB]">
              <AvatarImage src={row.profileImage || undefined} alt={row.name} />
              <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                {getInitials(row.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#1F2937]">
                {row.name}
              </p>
              <p className="truncate text-xs text-[#6B7280]">{row.email}</p>
            </div>
          </div>
        ),
      },
      {
        key: "role",
        header: "Role",
        cell: (row) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              className={
                row.role === "admin"
                  ? "rounded-full bg-[#1F2937] px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#1F2937]"
                  : row.role === "seller"
                    ? "rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] hover:bg-[#FEF3C7]"
                    : "rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] hover:bg-[#CCFBF1]"
              }
            >
              {row.role}
            </Badge>
            {row.role === "seller" && row.sellerStatus ? (
              <StatusBadge status={row.sellerStatus} />
            ) : null}
          </div>
        ),
      },
      {
        key: "status",
        header: "Account",
        cell: (row) =>
          row.isBanned ? (
            <Badge className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]">
              Banned
            </Badge>
          ) : (
            <Badge className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]">
              Active
            </Badge>
          ),
      },
      {
        key: "joined",
        header: "Joined",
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
              onClick={() => void handleOpenDetail(row)}
              className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937]"
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </Button>

            {row.role === "user" && !row.isBanned ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPromoteTarget(row)}
                className="h-8 rounded-lg border-[#0F766E]/30 bg-white px-2.5 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/40"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Promote
              </Button>
            ) : null}

            {row.role !== "admin" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setBanTarget(row)}
                className={
                  row.isBanned
                    ? "h-8 rounded-lg border-[#16A34A]/30 bg-white px-2.5 text-xs font-semibold text-[#15803D] hover:bg-[#DCFCE7]/50"
                    : "h-8 rounded-lg border-[#DC2626]/30 bg-white px-2.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50"
                }
              >
                {row.isBanned ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Unban
                  </>
                ) : (
                  <>
                    <Ban className="h-3.5 w-3.5" />
                    Ban
                  </>
                )}
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 text-xs text-[#6B7280]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Protected
              </span>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load users"
        message={error}
        onRetry={() => void loadUsers()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Search community accounts, inspect order history, promote buyers to
        approved sellers, or ban/unban accounts.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by name or email..."
        isLoading={isLoading}
        emptyIcon={Users}
        emptyTitle="No users found"
        emptyDescription="Try changing the search keyword or role filter."
        page={data?.page ?? page}
        pages={data?.pages ?? 1}
        total={data?.total}
        limit={PAGE_LIMIT}
        onPageChange={(nextPage) => setPage(nextPage)}
        filters={
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
              <SelectValue>
                {(value: string | null) =>
                  ROLE_OPTIONS.find((opt) => opt.value === value)?.label ??
                  "All Roles"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="start" alignItemWithTrigger={false}>
              {ROLE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              User Details
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B7280]">
              Account profile and recent order activity.
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
            </div>
          ) : detailData ? (
            <div className="mt-3 space-y-5">
              <div className="flex items-center gap-3.5">
                <Avatar className="h-12 w-12 border border-[#E5E7EB]">
                  <AvatarImage
                    src={detailData.user.profileImage || undefined}
                    alt={detailData.user.name}
                  />
                  <AvatarFallback className="bg-[#CCFBF1] text-sm font-bold text-[#0F766E]">
                    {getInitials(detailData.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-bold text-[#1F2937]">
                    {detailData.user.name}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {detailData.user.email}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <Badge className="rounded-full bg-[#CCFBF1] text-[10px] font-semibold text-[#0F766E]">
                      {detailData.user.role}
                    </Badge>
                    {detailData.user.sellerStatus ? (
                      <StatusBadge status={detailData.user.sellerStatus} />
                    ) : null}
                    {detailData.user.isBanned ? (
                      <Badge className="rounded-full bg-[#FEE2E2] text-[10px] font-semibold text-[#B91C1C]">
                        Banned
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-[#6B7280]">Phone</span>
                  <p className="mt-0.5 text-[#1F2937]">
                    {detailData.user.phone || "Not provided"}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-[#6B7280]">Joined</span>
                  <p className="mt-0.5 text-[#1F2937]">
                    {format(new Date(detailData.user.createdAt), "MMM d, yyyy")}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-semibold text-[#6B7280]">Address</span>
                  <p className="mt-0.5 text-[#1F2937]">
                    {detailData.user.address || "Not provided"}
                  </p>
                </div>
              </div>

              <Separator className="bg-[#E5E7EB]" />

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#1F2937]">
                  Orders ({detailData.orders.length})
                </h3>
                {detailData.orders.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#FAFAF7] p-4 text-center text-xs text-[#6B7280]">
                    No orders associated with this user yet.
                  </p>
                ) : (
                  <ul className="max-h-60 divide-y divide-[#E5E7EB] overflow-y-auto rounded-lg border border-[#E5E7EB]">
                    {detailData.orders.map((order) => (
                      <li
                        key={order.id}
                        className="flex items-center justify-between gap-3 p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#1F2937]">
                            {order.listingTitle}
                          </p>
                          <p className="font-mono text-[11px] text-[#6B7280]">
                            #{order.id.slice(-8).toUpperCase()} ·{" "}
                            {format(new Date(order.createdAt), "MMM d, yyyy")}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <PriceTag amount={order.amount} size="sm" />
                          <StatusBadge status={order.status} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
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
        open={Boolean(banTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setBanTarget(null);
        }}
        title={banTarget?.isBanned ? "Unban this user?" : "Ban this user?"}
        description={
          banTarget?.isBanned
            ? `Restore account access for ${banTarget.name} (${banTarget.email}).`
            : banTarget
              ? `Banning ${banTarget.name} (${banTarget.email}) will immediately revoke all of their active sessions and block future sign-ins.`
              : ""
        }
        confirmLabel={banTarget?.isBanned ? "Unban User" : "Ban User"}
        variant={banTarget?.isBanned ? "default" : "danger"}
        isLoading={isMutating}
        onConfirm={handleConfirmBanToggle}
      />

      <ConfirmDialog
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setPromoteTarget(null);
        }}
        title="Promote to approved seller?"
        description={
          promoteTarget
            ? `Grant ${promoteTarget.name} (${promoteTarget.email}) immediate approved seller access. An approved seller application record and notification will be created automatically.`
            : ""
        }
        confirmLabel="Promote to Seller"
        isLoading={isMutating}
        onConfirm={handleConfirmPromote}
      />
    </div>
  );
}
