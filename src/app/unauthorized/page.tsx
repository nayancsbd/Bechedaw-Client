import { Home, LogIn, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#D97706] shadow-sm">
        <ShieldAlert className="h-10 w-10" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-[#DC2626]">
        Access Denied
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1F2937]">
        Unauthorized page
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#6B7280]">
        You do not have permission to view this area with your current account
        role. Switch accounts or head back to the marketplace home.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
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
          href="/login"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-lg border-[#E5E7EB] px-5 font-semibold",
          )}
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          Go to Login
        </Link>
      </div>
    </main>
  );
}
