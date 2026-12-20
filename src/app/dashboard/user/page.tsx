import { SectionHeading } from "@/components/shared/SectionHeading";

export default function UserDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Buyer"
        title="My Dashboard"
        subtitle="Track your orders, reviews, wishlist, and profile settings."
      />
    </main>
  );
}
