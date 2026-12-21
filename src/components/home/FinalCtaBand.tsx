"use client";

import { ArrowRight, Store } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export function FinalCtaBand() {
  const { isAuthenticated, isSeller } = useAuth();

  const startSellingHref = !isAuthenticated
    ? "/register"
    : isSeller
      ? "/dashboard/seller"
      : "/become-seller";

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-4 pb-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.28 }}
        className="overflow-hidden rounded-2xl bg-[#0F766E] px-6 py-12 text-center shadow-md sm:px-12 sm:py-16"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-[#CCFBF1]">
          Ready to declutter?
        </p>
        <h2 className="mx-auto mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Turn Your Pre-Owned Items Into Cash Today
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#CCFBF1]/90 sm:text-base">
          Apply as a verified seller in minutes, reach thousands of local
          buyers, and get paid securely through Stripe.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={startSellingHref}
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-11 rounded-lg bg-[#F59E0B] px-6 text-sm font-bold text-[#1F2937] shadow-sm hover:bg-[#D97706] hover:text-white",
            )}
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            Start Selling
          </Link>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 rounded-lg border-white/30 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/20 hover:text-white",
            )}
          >
            Browse Listings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
