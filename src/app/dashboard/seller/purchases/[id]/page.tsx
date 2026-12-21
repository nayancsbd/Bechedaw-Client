import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UserOrderDetailClient } from "@/components/dashboard/UserOrderDetailClient";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const metadata: Metadata = {
  title: "Purchase Details | Bechedaw.com",
  description: "View order timeline, payment status, and buyer actions.",
};

export const dynamic = "force-dynamic";

export default async function SellerPurchaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!OBJECT_ID_REGEX.test(id)) {
    notFound();
  }

  return (
    <UserOrderDetailClient
      orderId={id}
      backHref="/dashboard/seller/purchases"
    />
  );
}
