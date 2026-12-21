import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { NotificationsPageClient } from "@/components/dashboard/NotificationsPageClient";
import { getServerSession } from "@/lib/server-session";

export const metadata: Metadata = {
  title: "Notifications | Bechedaw.com",
  description: "View and manage your Bechedaw.com notifications.",
};

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/notifications");
  }
  if (session.user.isBanned) {
    redirect("/banned");
  }

  return (
    <DashboardShell
      role={session.user.role}
      userName={session.user.name}
      userEmail={session.user.email}
      userImage={session.user.image ?? undefined}
    >
      <NotificationsPageClient />
    </DashboardShell>
  );
}
