"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full rounded-xl border border-[#DC2626]/20 bg-white text-center shadow-sm">
        <CardContent className="p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-[#1F2937]">
            Dashboard error
          </h2>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            We could not load this dashboard section. Please retry.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button
              type="button"
              onClick={reset}
              className="h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#1F2937]",
              )}
            >
              Dashboard Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
