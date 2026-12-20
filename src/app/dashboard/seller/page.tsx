import { SectionHeading } from "@/components/shared/SectionHeading";

export default function SellerDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Seller"
        title="Seller Dashboard"
        subtitle="Manage your approved listings, sales, and earnings."
      />
    </main>
  );
}
