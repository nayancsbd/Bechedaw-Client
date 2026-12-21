import { Clock, ShoppingBag, XCircle } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SellerStatus } from "@/types/marketplace";

interface SellerStatusNoticeProps {
  status: Exclude<SellerStatus, "approved"> | null;
  name: string;
}

export function SellerStatusNotice({ status, name }: SellerStatusNoticeProps) {
  const isRejected = status === "rejected";

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-8">
        <Logo href="/" />
      </div>
      <Card className="w-full rounded-xl border border-[#E5E7EB] bg-white text-center shadow-sm">
        <CardContent className="p-8">
          <div
            className={cn(
              "mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full",
              isRejected
                ? "bg-[#FEE2E2] text-[#DC2626]"
                : "bg-[#FEF3C7] text-[#D97706]",
            )}
          >
            {isRejected ? (
              <XCircle className="h-8 w-8" aria-hidden="true" />
            ) : (
              <Clock className="h-8 w-8" aria-hidden="true" />
            )}
          </div>

          <div className="mb-3 flex justify-center">
            <StatusBadge status={isRejected ? "rejected" : "pending"} />
          </div>

          <h1 className="text-2xl font-bold text-[#1F2937]">
            {isRejected
              ? "Seller Application Rejected"
              : "Seller Account Pending Approval"}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-[#6B7280]">
            {isRejected
              ? `Hi ${name}, your seller application was not approved at this time. You can continue buying on Bechedaw or submit a new application with updated details.`
              : `Hi ${name}, thank you for applying to sell on Bechedaw.com! Our team is reviewing your application. You will receive a notification as soon as it is approved.`}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-lg bg-[#0F766E] px-5 font-semibold text-white hover:bg-[#115E59]",
              )}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Browse Listings
            </Link>
            {isRejected ? (
              <Link
                href="/become-seller"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-lg border-[#E5E7EB] px-5 font-semibold",
                )}
              >
                Re-apply to Sell
              </Link>
            ) : (
              <Link
                href="/dashboard/user"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-lg border-[#E5E7EB] px-5 font-semibold",
                )}
              >
                Buyer Dashboard
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
