import { redirect } from "next/navigation";
import { SellerStatusNotice } from "@/components/auth/SellerStatusNotice";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getServerSession } from "@/lib/server-session";

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/dashboard/seller");
  }
  if (session.user.isBanned) {
    redirect("/banned");
  }
  if (session.user.role !== "seller") {
    redirect("/unauthorized");
  }
  if (session.user.sellerStatus !== "approved") {
    return (
      <SellerStatusNotice
        status={session.user.sellerStatus ?? "pending"}
        name={session.user.name}
      />
    );
  }

  return (
    <DashboardShell
      role="seller"
      userName={session.user.name}
      userEmail={session.user.email}
      userImage={session.user.image ?? undefined}
    >
      {children}
    </DashboardShell>
  );
}
