import type { Metadata } from "next";
import { UserReviewsClient } from "@/components/dashboard/UserReviewsClient";

export const metadata: Metadata = {
  title: "My Reviews",
  description: "View your submitted reviews and rate delivered orders.",
};

export default function UserReviewsPage() {
  return <UserReviewsClient />;
}
