import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/user");
  }
  if (session.user.isBanned) {
    redirect("/banned");
  }
  if (session.user.role !== "user" && session.user.role !== "seller") {
    redirect("/unauthorized");
  }

  return <>{children}</>;
}
