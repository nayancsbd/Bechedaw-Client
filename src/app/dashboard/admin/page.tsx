import { SectionHeading } from "@/components/shared/SectionHeading";

export default function AdminDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Admin"
        title="Admin Dashboard"
        subtitle="Full analytics and moderation tools coming in the dashboard phase."
      />
    </main>
  );
}
