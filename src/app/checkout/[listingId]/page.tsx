import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const metadata: Metadata = {
  title: "Checkout | Bechedaw.com",
  description: "Complete your order securely with Stripe Checkout.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;

  if (!OBJECT_ID_REGEX.test(listingId)) {
    notFound();
  }

  return <CheckoutClient listingId={listingId} />;
}
