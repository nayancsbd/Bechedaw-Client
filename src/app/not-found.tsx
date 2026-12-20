import { Compass, Home, Search } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E] shadow-sm">
        <Compass className="h-10 w-10" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-[#F59E0B]">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1F2937]">
        Page not found
      </h1>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#6B7280]">
        The listing or page you are looking for may have been moved, sold, or
        removed. Let&apos;s get you back to the marketplace.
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
          href="/listings"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-lg border-[#E5E7EB] px-5 font-semibold",
          )}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Browse Listings
        </Link>
      </div>
    </main>
  );
}
