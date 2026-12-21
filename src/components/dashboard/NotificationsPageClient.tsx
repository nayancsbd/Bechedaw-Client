"use client";

import { formatDistanceToNow } from "date-fns";
import {
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationsResponse {
  items: NotificationRecord[];
  unreadCount: number;
  total: number;
  page: number;
  pages: number;
}

const PAGE_LIMIT = 12;

export function NotificationsPageClient() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<NotificationsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const unreadParam = filter === "unread" ? "&unreadOnly=true" : "";
      const result = await api.get<NotificationsResponse>(
        `/api/notifications?page=${page}&limit=${PAGE_LIMIT}${unreadParam}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load notifications.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const unreadParam = filter === "unread" ? "&unreadOnly=true" : "";
        const result = await api.get<NotificationsResponse>(
          `/api/notifications?page=${page}&limit=${PAGE_LIMIT}${unreadParam}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load notifications.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [filter, page]);

  const handleFilterChange = (value: string) => {
    setFilter(value === "unread" ? "unread" : "all");
    setPage(1);
  };

  const handleMarkRead = async (
    item: NotificationRecord,
    navigateAfter: boolean,
  ) => {
    if (!item.isRead) {
      setMarkingId(item.id);
      try {
        await api.patch(`/api/notifications/${item.id}/read`);
        setData((prev) => {
          if (!prev) return prev;
          const nextItems =
            filter === "unread"
              ? prev.items.filter((n) => n.id !== item.id)
              : prev.items.map((n) =>
                  n.id === item.id ? { ...n, isRead: true } : n,
                );
          return {
            ...prev,
            items: nextItems,
            unreadCount: Math.max(0, prev.unreadCount - 1),
          };
        });
      } catch (err) {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not mark notification as read.",
        );
      } finally {
        setMarkingId(null);
      }
    }

    if (navigateAfter && item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (!data || data.unreadCount === 0 || isMarkingAll) return;
    setIsMarkingAll(true);
    try {
      await api.patch("/api/notifications/read-all");
      toast.success("All notifications marked as read.");
      await loadNotifications();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not mark all notifications as read.",
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const items = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const pages = data?.pages ?? 1;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[#6B7280]">
            Stay updated on orders, payments, listing reviews, and account
            alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={filter} onValueChange={handleFilterChange}>
            <TabsList className="bg-white border border-[#E5E7EB]">
              <TabsTrigger value="all" className="text-xs font-semibold">
                All
              </TabsTrigger>
              <TabsTrigger value="unread" className="text-xs font-semibold">
                Unread
                {unreadCount > 0 ? (
                  <Badge className="ml-1.5 rounded-full bg-[#0F766E] px-1.5 py-0 text-[10px] text-white">
                    {unreadCount}
                  </Badge>
                ) : null}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {unreadCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMarkingAll}
              onClick={() => void handleMarkAllRead()}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/40"
            >
              {isMarkingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5" />
              )}
              Mark all read
            </Button>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
          <CardContent className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="space-y-2 border-b border-[#E5E7EB] pb-4 last:border-0 last:pb-0">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : error ? (
        <ErrorState
          title="Could not load notifications"
          message={error}
          onRetry={() => void loadNotifications()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={
            filter === "unread"
              ? "No unread notifications"
              : "No notifications yet"
          }
          description={
            filter === "unread"
              ? "You are all caught up! Switch to All to view earlier alerts."
              : "Notifications about orders, listings, and payments will appear here."
          }
        />
      ) : (
        <Card className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
          <ul className="divide-y divide-[#E5E7EB]">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "flex flex-col gap-3 p-5 transition-colors sm:flex-row sm:items-start sm:justify-between",
                  item.isRead ? "bg-white" : "bg-[#CCFBF1]/20",
                )}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead ? (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-[#0F766E]"
                        aria-label="Unread"
                      />
                    ) : null}
                    <h2 className="text-sm font-bold text-[#1F2937]">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[#4B5563]">
                    {item.message}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {formatDistanceToNow(new Date(item.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!item.isRead ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={markingId === item.id}
                      onClick={() => void handleMarkRead(item, false)}
                      className="h-8 rounded-lg px-2.5 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/50"
                    >
                      {markingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      Mark read
                    </Button>
                  ) : null}

                  {item.link ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleMarkRead(item, true)}
                      className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F4F2]"
                    >
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {pages > 1 ? (
        <div className="flex items-center justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={`?page=${Math.max(1, page - 1)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page > 1) setPage((prev) => prev - 1);
                  }}
                  aria-disabled={page <= 1}
                  className={
                    page <= 1
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer rounded-lg"
                  }
                />
              </PaginationItem>
              <PaginationItem>
                <span className="px-3 text-xs font-medium text-[#6B7280]">
                  Page {page} of {pages}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href={`?page=${Math.min(pages, page + 1)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page < pages) setPage((prev) => prev + 1);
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
        </div>
      ) : null}
    </div>
  );
}
