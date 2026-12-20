import { redirect } from "next/navigation";
import { getRoleDashboard, getServerSession } from "@/lib/server-session";

export default async function DashboardRedirectPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard");
  }
  if (session.user.isBanned) {
    redirect("/banned");
  }
  redirect(getRoleDashboard(session.user.role));
}
