"use client";

import {
  Bell,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  DASHBOARD_NAV_BY_ROLE,
  getDashboardPageTitle,
  getRoleLabel,
  isNavItemActive,
} from "@/components/dashboard/dashboard-nav";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Logo } from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/marketplace";

interface DashboardShellProps {
  role: UserRole;
  userName: string;
  userEmail: string;
  userImage?: string;
  children: React.ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardShell({
  role,
  userName,
  userEmail,
  userImage,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navItems = DASHBOARD_NAV_BY_ROLE[role];
  const pageTitle = getDashboardPageTitle(pathname, role);
  const roleLabel = getRoleLabel(role);
  const profileHref =
    role === "seller"
      ? "/dashboard/seller/profile"
      : role === "user"
        ? "/dashboard/user/profile"
        : "/dashboard/admin";

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isCollapsed && "justify-center px-2",
              active
                ? "bg-[#CCFBF1] font-semibold text-[#0F766E]"
                : "text-[#374151] hover:bg-[#F3F4F2] hover:text-[#1F2937]",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[#0F766E]" : "text-[#6B7280]",
              )}
              aria-hidden="true"
            />
            {!isCollapsed ? (
              <span className="truncate">{item.label}</span>
            ) : null}
          </Link>
        );
      })}

      <div className="my-3 border-t border-[#E5E7EB]" />

      <Link
        href="/dashboard/notifications"
        onClick={onNavigate}
        title={isCollapsed ? "Notifications" : undefined}
        aria-current={
          pathname === "/dashboard/notifications" ? "page" : undefined
        }
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          isCollapsed && "justify-center px-2",
          pathname === "/dashboard/notifications"
            ? "bg-[#CCFBF1] font-semibold text-[#0F766E]"
            : "text-[#374151] hover:bg-[#F3F4F2] hover:text-[#1F2937]",
        )}
      >
        <Bell
          className={cn(
            "h-4 w-4 shrink-0",
            pathname === "/dashboard/notifications"
              ? "text-[#0F766E]"
              : "text-[#6B7280]",
          )}
          aria-hidden="true"
        />
        {!isCollapsed ? <span className="truncate">Notifications</span> : null}
      </Link>

      <Link
        href="/"
        onClick={onNavigate}
        title={isCollapsed ? "Back to Marketplace" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#6B7280] transition-colors hover:bg-[#F3F4F2] hover:text-[#1F2937]",
          isCollapsed && "justify-center px-2",
        )}
      >
        <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
        {!isCollapsed ? (
          <span className="truncate">Back to Marketplace</span>
        ) : null}
      </Link>
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#FAFAF7]">
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-[#E5E7EB] bg-white transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-[#E5E7EB] px-4",
            collapsed ? "justify-center px-2" : "justify-between",
          )}
        >
          {!collapsed ? <Logo href="/" /> : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="h-8 w-8 rounded-lg text-[#6B7280] hover:bg-[#F3F4F2] hover:text-[#1F2937]"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto">
          {renderNavLinks(collapsed)}
        </div>

        <div className="border-t border-[#E5E7EB] p-3">
          {!collapsed ? (
            <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-[#FAFAF7] px-2.5 py-2">
              <Avatar className="h-8 w-8 border border-[#E5E7EB]">
                <AvatarImage src={userImage || undefined} alt={userName} />
                <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#1F2937]">
                  {userName}
                </p>
                <p className="truncate text-[11px] text-[#6B7280]">
                  {roleLabel} Account
                </p>
              </div>
            </div>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            disabled={isLoggingOut}
            onClick={() => void handleLogout()}
            title={collapsed ? "Logout" : undefined}
            className={cn(
              "h-9 w-full rounded-lg text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]",
              collapsed ? "justify-center px-2" : "justify-start px-3",
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed ? <span>Logout</span> : null}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="h-9 w-9 shrink-0 rounded-lg border-[#E5E7EB] bg-white lg:hidden"
                  />
                }
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex w-72 flex-col bg-white p-0"
              >
                <SheetHeader className="border-b border-[#E5E7EB] px-4 py-3.5 text-left">
                  <SheetTitle className="flex items-center">
                    <Logo href="/" />
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Dashboard navigation menu
                  </SheetDescription>
                </SheetHeader>
                <div className="flex flex-1 flex-col overflow-y-auto">
                  {renderNavLinks(false, () => setMobileOpen(false))}
                </div>
                <div className="border-t border-[#E5E7EB] p-3">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="h-9 w-full justify-start rounded-lg px-3 text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]"
                  >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Logout
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-extrabold text-[#1F2937] sm:text-xl">
                  {pageTitle}
                </h1>
                <Badge className="hidden rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] hover:bg-[#CCFBF1] sm:inline-flex">
                  {roleLabel}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />

            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white p-1 pr-2.5 text-left transition-colors hover:bg-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">
                <Avatar className="h-7 w-7 border border-[#E5E7EB]">
                  <AvatarImage src={userImage || undefined} alt={userName} />
                  <AvatarFallback className="bg-[#CCFBF1] text-[11px] font-bold text-[#0F766E]">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-[120px] truncate text-xs font-semibold text-[#1F2937] sm:inline">
                  {userName}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-56 rounded-xl border border-[#E5E7EB] bg-white p-1 shadow-lg"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2.5 py-2">
                    <p className="truncate text-sm font-semibold text-[#1F2937]">
                      {userName}
                    </p>
                    <p className="truncate text-xs font-normal text-[#6B7280]">
                      {userEmail}
                    </p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push(profileHref)}
                  className="cursor-pointer rounded-lg"
                >
                  <User className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  {role === "admin" ? "Overview" : "Profile Settings"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/dashboard/notifications")}
                  className="cursor-pointer rounded-lg"
                >
                  <Bell className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  Notifications
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/")}
                  className="cursor-pointer rounded-lg"
                >
                  <Home className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  Back to Marketplace
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="cursor-pointer rounded-lg text-[#DC2626] focus:bg-[#FEE2E2]/60 focus:text-[#B91C1C]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
