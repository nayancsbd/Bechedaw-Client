import { cookies } from "next/headers";
import type { SellerStatus, UserRole } from "@/types/marketplace";

export interface ServerSessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  sellerStatus?: SellerStatus | null;
  isBanned: boolean;
}

export interface ServerSessionResult {
  user: ServerSessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}

export function getRoleDashboard(role: UserRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export async function getServerSession(): Promise<ServerSessionResult | null> {
  const apiUrl = (process.env.API_URL || "http://localhost:5001").replace(
    /\/+$/,
    "",
  );
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  if (!cookieHeader) {
    return null;
  }

  try {
    const response = await fetch(`${apiUrl}/api/auth/get-session`, {
      method: "GET",
      headers: {
        Cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as {
      user?: {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
        sellerStatus?: string | null;
        isBanned?: boolean;
      };
      session?: {
        id: string;
        userId: string;
        expiresAt: string;
      };
    } | null;

    if (!data?.user || !data?.session) {
      return null;
    }

    const role: UserRole =
      data.user.role === "admin" || data.user.role === "seller"
        ? data.user.role
        : "user";

    const sellerStatus: SellerStatus | null =
      data.user.sellerStatus === "pending" ||
      data.user.sellerStatus === "approved" ||
      data.user.sellerStatus === "rejected"
        ? data.user.sellerStatus
        : null;

    return {
      user: {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        image: data.user.image ?? null,
        role,
        sellerStatus,
        isBanned: Boolean(data.user.isBanned),
      },
      session: data.session,
    };
  } catch {
    return null;
  }
}
