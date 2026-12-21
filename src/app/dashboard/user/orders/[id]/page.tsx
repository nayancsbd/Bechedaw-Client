import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UserOrderDetailClient } from "@/components/dashboard/UserOrderDetailClient";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const metadata: Metadata = {
  title: "Order Details | Bechedaw.com",
  description: "View order status timeline, payment info, and actions.",
};

export const dynamic = "force-dynamic";

export default async function UserOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!OBJECT_ID_REGEX.test(id)) {
    notFound();
  }

  return <UserOrderDetailClient orderId={id} />;
}
