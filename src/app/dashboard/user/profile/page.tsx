import type { Metadata } from "next";
import { ProfileFormClient } from "@/components/dashboard/ProfileFormClient";
import { getServerSession } from "@/lib/server-session";

export const metadata: Metadata = {
  title: "Profile Settings | Bechedaw.com",
  description: "Update your personal profile information on Bechedaw.com.",
};

export const dynamic = "force-dynamic";

export default async function UserProfilePage() {
  const session = await getServerSession();
  const isSeller = session?.user.role === "seller";

  return <ProfileFormClient showBusinessFields={isSeller} />;
}
