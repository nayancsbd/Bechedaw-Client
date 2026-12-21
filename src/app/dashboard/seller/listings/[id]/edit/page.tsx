import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellerListingFormClient } from "@/components/dashboard/SellerListingFormClient";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const metadata: Metadata = {
  title: "Edit Listing | Bechedaw.com",
  description: "Update your pre-owned listing details.",
};

export const dynamic = "force-dynamic";

export default async function EditSellerListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!OBJECT_ID_REGEX.test(id)) {
    notFound();
  }

  return <SellerListingFormClient listingId={id} />;
}
