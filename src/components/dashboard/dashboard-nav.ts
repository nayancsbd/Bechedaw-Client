import {
  FolderTree,
  Heart,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  Package,
  PlusSquare,
  Receipt,
  ShoppingBag,
  Star,
  Store,
  User,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/marketplace";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const DASHBOARD_NAV_BY_ROLE: Record<UserRole, DashboardNavItem[]> = {
  user: [
    {
      label: "Overview",
      href: "/dashboard/user",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "My Orders",
      href: "/dashboard/user/orders",
      icon: ShoppingBag,
    },
    {
      label: "My Reviews",
      href: "/dashboard/user/reviews",
      icon: Star,
    },
    {
      label: "Wishlist",
      href: "/dashboard/user/wishlist",
      icon: Heart,
    },
    {
      label: "Become a Seller",
      href: "/dashboard/user/become-seller",
      icon: UserPlus,
    },
    {
      label: "Profile",
      href: "/dashboard/user/profile",
      icon: User,
    },
  ],
  seller: [
    {
      label: "Overview",
      href: "/dashboard/seller",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "My Listings",
      href: "/dashboard/seller/listings",
      icon: ListChecks,
      exact: true,
    },
    {
      label: "Create Listing",
      href: "/dashboard/seller/listings/create",
      icon: PlusSquare,
    },
    {
      label: "My Sales",
      href: "/dashboard/seller/sales",
      icon: Store,
    },
    {
      label: "My Purchases",
      href: "/dashboard/seller/purchases",
      icon: ShoppingBag,
    },
    {
      label: "Payments",
      href: "/dashboard/seller/payments",
      icon: Wallet,
    },
    {
      label: "Profile",
      href: "/dashboard/seller/profile",
      icon: User,
    },
  ],
  admin: [
    {
      label: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Users",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      label: "Sellers",
      href: "/dashboard/admin/sellers",
      icon: Store,
    },
    {
      label: "Listings",
      href: "/dashboard/admin/listings",
      icon: ListChecks,
    },
    {
      label: "Categories",
      href: "/dashboard/admin/categories",
      icon: FolderTree,
    },
    {
      label: "Orders",
      href: "/dashboard/admin/orders",
      icon: Package,
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: Receipt,
    },
    {
      label: "Reviews",
      href: "/dashboard/admin/reviews",
      icon: MessageSquareText,
    },
  ],
};

export function isNavItemActive(
  pathname: string,
  item: DashboardNavItem,
): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function getDashboardPageTitle(
  pathname: string,
  role: UserRole,
): string {
  if (pathname === "/dashboard/notifications") {
    return "Notifications";
  }

  const items = DASHBOARD_NAV_BY_ROLE[role];
  const matched = items.find((item) => isNavItemActive(pathname, item));
  if (matched) {
    return matched.label;
  }

  if (pathname.includes("/orders/")) return "Order Details";
  if (pathname.includes("/listings/") && pathname.includes("/edit")) {
    return "Edit Listing";
  }
  if (pathname.includes("/sellers/")) return "Seller Details";
  if (pathname.includes("/users/")) return "User Details";

  if (role === "admin") return "Admin Dashboard";
  if (role === "seller") return "Seller Dashboard";
  return "Buyer Dashboard";
}

export function getRoleLabel(role: UserRole): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}
