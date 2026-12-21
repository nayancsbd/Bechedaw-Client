import type { Metadata } from "next";
import { UserWishlistClient } from "@/components/dashboard/UserWishlistClient";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Manage your saved pre-owned listings on Bechedaw.com.",
};

export default function UserWishlistPage() {
  return <UserWishlistClient />;
}
