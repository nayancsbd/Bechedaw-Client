import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/admin");
  }
  if (session.user.isBanned) {
    redirect("/banned");
  }
  if (session.user.role !== "admin") {
    redirect("/unauthorized");
  }

  return <>{children}</>;
}
