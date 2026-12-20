"use client";

import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiClientError } from "@/lib/api";

interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationsPayload {
  items: NotificationItem[];
  unreadCount: number;
}

export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.get<NotificationsPayload>(
        "/api/notifications?page=1&limit=8",
      );
      setItems(data?.items ?? []);
      setUnreadCount(data?.unreadCount ?? 0);
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      void loadNotifications();
    }
  };

  const handleItemClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      try {
        await api.patch(`/api/notifications/${item.id}/read`);
        setItems((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not mark notification as read",
        );
      }
    }
    if (item.link) {
      setOpen(false);
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setIsMarkingAll(true);
    try {
      await api.patch("/api/notifications/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Failed to mark all notifications as read",
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1F2937] transition-colors hover:bg-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-80 rounded-xl border border-[#E5E7EB] bg-white p-0 shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-[#1F2937]">Notifications</p>
            <p className="text-xs text-[#6B7280]">{unreadCount} unread</p>
          </div>
          {unreadCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isMarkingAll}
              onClick={handleMarkAllRead}
              className="h-7 rounded-lg px-2 text-xs text-[#0F766E] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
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

        <ScrollArea className="max-h-80">
          {isLoading ? (
            <div className="space-y-3 p-4">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : items.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Bell className="mx-auto mb-2 h-6 w-6 text-[#6B7280]/60" />
              <p className="text-sm font-medium text-[#1F2937]">All caught up</p>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                No notifications yet.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => void handleItemClick(item)}
                    className={`flex w-full flex-col items-start gap-1 px-4 py-3 text-left transition-colors hover:bg-[#FAFAF7] ${
                      item.isRead ? "bg-white" : "bg-[#CCFBF1]/25"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1F2937]">
                        {item.title}
                      </span>
                      {!item.isRead ? (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0F766E]" />
                      ) : null}
                    </div>
                    <span className="line-clamp-2 text-xs text-[#6B7280]">
                      {item.message}
                    </span>
                    <span className="text-[11px] text-[#6B7280]/80">
                      {formatDistanceToNow(new Date(item.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
