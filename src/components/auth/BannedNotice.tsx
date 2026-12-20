"use client";

import { Ban, Home } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export function BannedNotice() {
  const { signOut, isAuthenticated } = useAuth();
  const signedOutRef = useRef(false);

  useEffect(() => {
    if (isAuthenticated && !signedOutRef.current) {
      signedOutRef.current = true;
      void signOut();
    }
  }, [isAuthenticated, signOut]);

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full rounded-xl border border-[#DC2626]/25 bg-white text-center shadow-sm">
        <CardContent className="p-8">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
            <Ban className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Account Banned</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
            Your account has been suspended by an administrator and you have been
            signed out. If you believe this is a mistake, please contact
            support@bechedaw.com.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-lg bg-[#0F766E] px-5 font-semibold text-white hover:bg-[#115E59]",
              )}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-lg border-[#E5E7EB] px-5 font-semibold",
              )}
            >
              Contact Support
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
