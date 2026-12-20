"use client";

import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Logo } from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
] as const;

function getInitials(name?: string | null): string {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isAuthenticated, isSeller, isPending, signOut } =
    useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  const ordersHref =
    role === "admin"
      ? "/dashboard/admin/orders"
      : role === "seller"
        ? "/dashboard/seller/purchases"
        : "/dashboard/user/orders";

  const profileHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "seller"
        ? "/dashboard/seller/profile"
        : "/dashboard/user/profile";

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    router.push(trimmed ? `/listings?q=${encodeURIComponent(trimmed)}` : "/listings");
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setMobileOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Logo size="md" />
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-[#CCFBF1]/70 text-[#0F766E]"
                      : "text-[#1F2937] hover:bg-[#F3F4F2] hover:text-[#0F766E]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <form
          onSubmit={handleSearch}
          className="hidden max-w-xs flex-1 items-center md:flex lg:max-w-sm"
        >
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pre-owned items..."
              aria-label="Search listings"
              className="h-9 rounded-lg border-[#E5E7EB] bg-[#FAFAF7] pl-9 pr-3 text-sm focus-visible:ring-[#0F766E]"
            />
          </div>
        </form>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <Skeleton className="h-9 w-28 rounded-lg" />
          ) : isAuthenticated && user ? (
            <>
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F3F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={user.image ?? ""} alt={user.name} />
                    <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-28 truncate text-sm font-medium">
                    {user.name}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-56 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg"
                >
                  <div className="px-2.5 py-2">
                    <p className="truncate text-sm font-semibold text-[#1F2937]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#6B7280]">
                      {user.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    render={<Link href={dashboardHref} />}
                    className="rounded-lg"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#0F766E]" />
                    Dashboard
                  </DropdownMenuItem>
                  {isSeller ? (
                    <DropdownMenuItem
                      render={<Link href="/dashboard/seller/listings" />}
                      className="rounded-lg"
                    >
                      <Package className="h-4 w-4 text-[#0F766E]" />
                      My Listings
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuItem
                    render={<Link href={ordersHref} />}
                    className="rounded-lg"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#0F766E]" />
                    My Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href={profileHref} />}
                    className="rounded-lg"
                  >
                    <Settings className="h-4 w-4 text-[#0F766E]" />
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void handleLogout()}
                    className="rounded-lg"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-9 rounded-lg border-[#E5E7EB] px-4 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-9 rounded-lg bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#115E59]",
                )}
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated ? <NotificationBell /> : null}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1F2937] hover:bg-[#F3F4F2]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-white p-0">
              <SheetHeader className="border-b border-[#E5E7EB] px-5 py-4 text-left">
                <SheetTitle>
                  <Logo size="sm" href={null} />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-5 p-5">
                <form onSubmit={handleSearch} className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                    aria-hidden="true"
                  />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pre-owned items..."
                    aria-label="Search listings"
                    className="h-10 rounded-lg border-[#E5E7EB] bg-[#FAFAF7] pl-9 text-sm"
                  />
                </form>

                <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                  {NAV_LINKS.map((link) => {
                    const active =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-[#CCFBF1]/70 text-[#0F766E]"
                            : "text-[#1F2937] hover:bg-[#F3F4F2]",
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="border-t border-[#E5E7EB] pt-4">
                  {isPending ? (
                    <Skeleton className="h-10 w-full rounded-lg" />
                  ) : isAuthenticated && user ? (
                    <div className="flex flex-col gap-1.5">
                      <div className="mb-2 flex items-center gap-3 rounded-lg bg-[#FAFAF7] p-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={user.image ?? ""} alt={user.name} />
                          <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#1F2937]">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-[#6B7280]">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={dashboardHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F3F4F2]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#0F766E]" />
                        Dashboard
                      </Link>
                      {isSeller ? (
                        <Link
                          href="/dashboard/seller/listings"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F3F4F2]"
                        >
                          <Package className="h-4 w-4 text-[#0F766E]" />
                          My Listings
                        </Link>
                      ) : null}
                      <Link
                        href={ordersHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F3F4F2]"
                      >
                        <ShoppingBag className="h-4 w-4 text-[#0F766E]" />
                        My Orders
                      </Link>
                      <Link
                        href={profileHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1F2937] hover:bg-[#F3F4F2]"
                      >
                        <Settings className="h-4 w-4 text-[#0F766E]" />
                        Profile Settings
                      </Link>
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => void handleLogout()}
                        className="mt-2 h-9 w-full rounded-lg"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "outline" }),
                          "h-10 rounded-lg border-[#E5E7EB] font-semibold",
                        )}
                      >
                        Login
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "default" }),
                          "h-10 rounded-lg bg-[#0F766E] font-semibold text-white hover:bg-[#115E59]",
                        )}
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
