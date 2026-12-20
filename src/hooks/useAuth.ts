"use client";

import { useCallback } from "react";
import { clearAccessToken } from "@/lib/api";
import { authClient, type AuthClientUser } from "@/lib/auth-client";
import type { SellerStatus, UserRole } from "@/types/marketplace";

export function useAuth() {
  const sessionState = authClient.useSession();
  const rawUser = sessionState.data?.user as
    | (AuthClientUser & {
        role?: string;
        sellerStatus?: string | null;
        isBanned?: boolean;
      })
    | undefined;

  const role: UserRole | null = rawUser
    ? rawUser.role === "admin" || rawUser.role === "seller"
      ? rawUser.role
      : "user"
    : null;

  const sellerStatus: SellerStatus | null =
    rawUser?.sellerStatus === "pending" ||
    rawUser?.sellerStatus === "approved" ||
    rawUser?.sellerStatus === "rejected"
      ? rawUser.sellerStatus
      : null;

  const isBanned = Boolean(rawUser?.isBanned);
  const isAuthenticated = Boolean(rawUser);
  const isAdmin = role === "admin";
  const isSeller = role === "seller";
  const isApprovedSeller = role === "seller" && sellerStatus === "approved";
  const isPendingSeller = role === "seller" && sellerStatus === "pending";

  const signOut = useCallback(async () => {
    clearAccessToken();
    await authClient.signOut();
    clearAccessToken();
  }, []);

  return {
    session: sessionState.data,
    user: rawUser ?? null,
    role,
    sellerStatus,
    isBanned,
    isAuthenticated,
    isAdmin,
    isSeller,
    isApprovedSeller,
    isPendingSeller,
    isPending: sessionState.isPending,
    error: sessionState.error,
    refetch: sessionState.refetch,
    signOut,
  };
}
