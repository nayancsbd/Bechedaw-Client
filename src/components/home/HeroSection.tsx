"use client";

import {
  ArrowRight,
  Search,
  ShieldCheck,
  Star,
  Store,
  CreditCard,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Verified Sellers",
    subtitle: "Admin-reviewed accounts before any listing goes live.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    subtitle: "Protected Stripe Checkout with server-side verification.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    subtitle: "Real ratings from verified buyers on delivered orders.",
  },
] as const;

export function HeroSection() {
  const router = useRouter();
  const { isAuthenticated, isSeller } = useAuth();
  const [query, setQuery] = useState("");

  const startSellingHref = !isAuthenticated
    ? "/register"
    : isSeller
      ? "/dashboard/seller"
      : "/become-seller";

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/listings?q=${encodeURIComponent(trimmed)}` : "/listings");
  };

  return (
    <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-gradient-to-b from-[#CCFBF1]/35 via-[#FAFAF7] to-[#FAFAF7]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-6 lg:col-span-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/20 bg-white px-3.5 py-1 text-xs font-semibold text-[#0F766E] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
            Trusted Community Marketplace in Bangladesh
          </span>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#1F2937] sm:text-5xl lg:text-[3.25rem]">
            Give Pre-Owned Goods a{" "}
            <span className="text-[#0F766E]">Second Life</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#6B7280] sm:text-lg">
            Discover quality pre-loved electronics, furniture, vehicles, books,
            and more from verified local sellers — or turn unused items into
            value safely.
          </p>

          <form
            onSubmit={handleSearch}
            className="flex max-w-lg flex-col gap-2 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-sm sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search laptops, bikes, sofas, books..."
                aria-label="Search marketplace"
                className="h-10 border-0 bg-transparent pl-9 text-sm shadow-none focus-visible:ring-0"
              />
            </div>
            <Button
              type="submit"
              className="h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              Search
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={startSellingHref}
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 rounded-lg bg-[#0F766E] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#115E59]",
              )}
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              Start Selling
            </Link>
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-lg border-[#E5E7EB] bg-white px-6 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
              )}
            >
              Explore Listings
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <div className="grid grid-cols-12 gap-3 sm:gap-4">
            <div className="col-span-7 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-md">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80"
                  alt="Pre-owned laptop ready for a second home"
                  fill
                  priority
                  sizes="(max-width: 1024px) 60vw, 35vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
              <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-md">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80"
                    alt="Modern pre-owned living room sofa"
                    fill
                    priority
                    sizes="(max-width: 1024px) 40vw, 22vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-md">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=80"
                    alt="Curated second-hand book collection"
                    fill
                    sizes="(max-width: 1024px) 40vw, 22vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="border-t border-[#E5E7EB] bg-white/90">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1F2937]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#6B7280]">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
