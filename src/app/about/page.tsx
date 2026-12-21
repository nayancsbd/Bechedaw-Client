import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Recycle,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn about Bechedaw.com's mission to build a trusted, role-based community marketplace for pre-owned goods.",
};

const STATS = [
  { label: "Active Categories", value: "8+", detail: "Curated departments" },
  { label: "Seller Verification", value: "100%", detail: "Admin-reviewed applications" },
  { label: "Checkout Protection", value: "Stripe", detail: "Server-verified payments" },
  { label: "Cities Served", value: "4+", detail: "Dhaka, Chattogram, Sylhet & Khulna" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Users,
    title: "Create Your Account",
    description:
      "Sign up as a buyer to start shopping right away, or apply as a seller with your business details and verification document.",
  },
  {
    step: "02",
    icon: Store,
    title: "Moderated Listings",
    description:
      "Approved sellers submit items with photos, condition details, and fair BDT pricing. Every listing is reviewed before going live.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Safe Transactions",
    description:
      "Buyers pay via Stripe Checkout with server-side amount verification, unique transaction IDs, and clear order status tracking.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Deliver & Review",
    description:
      "Once an order is delivered, buyers leave one verified review to build a transparent trust score for the seller community.",
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Seller Onboarding",
    description:
      "Every seller account starts as pending until an admin reviews the submitted business profile and identity document. Pending sellers cannot publish listings.",
  },
  {
    icon: Sparkles,
    title: "Admin-Moderated Catalog",
    description:
      "Listings go through moderation before appearing in public search, keeping titles, pricing, categories, and photos clean and trustworthy.",
  },
  {
    icon: CreditCard,
    title: "Payment Integrity",
    description:
      "Order totals are always calculated from the database on the server, never trusted from the browser. Idempotent webhooks prevent duplicate charges.",
  },
  {
    icon: Recycle,
    title: "Circular Community Economy",
    description:
      "Giving quality electronics, furniture, books, and appliances a second life saves money for local families and reduces unnecessary waste.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-7 shadow-sm sm:p-10 lg:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          About Bechedaw.com
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-[#1F2937] sm:text-4xl">
          Giving Pre-Owned Goods a Trusted Second Life
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#6B7280] sm:text-base">
          Bechedaw.com is a community buy-and-sell marketplace built for safe,
          transparent local commerce. We combine verified seller onboarding,
          admin-moderated listings, server-verified Stripe payments, and
          delivered-order reviews so buyers and sellers can trade with
          confidence.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]",
            )}
          >
            Explore Listings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-lg border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
            )}
          >
            Join the Community
          </Link>
        </div>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {STATS.map((stat) => (
          <Card
            key={stat.label}
            className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
          >
            <CardContent className="p-5 sm:p-6">
              <p className="text-2xl font-extrabold text-[#0F766E] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-bold text-[#1F2937]">
                {stat.label}
              </p>
              <p className="mt-0.5 text-xs text-[#6B7280]">{stat.detail}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            Our Mission
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl">
            Built for Fairness, Clarity, and Local Reuse
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            Second-hand shopping shouldn&apos;t feel like a gamble. Our mission is
            to make buying and selling pre-owned items just as structured and
            reliable as modern retail — while keeping commerce personal,
            sustainable, and community-powered.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="flex h-full flex-col rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
              >
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold text-[#F59E0B]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1F2937]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mt-14">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            Trust & Safety
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl">
            How We Keep the Marketplace Safe
          </h2>
          <p className="mt-2 text-sm text-[#6B7280] sm:text-base">
            Every layer of Bechedaw.com is designed around strict role-based
            permissions, data integrity, and transparent accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card
                key={pillar.title}
                className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
              >
                <CardContent className="flex gap-4 p-6">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1F2937]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                      {pillar.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mt-14 rounded-2xl bg-[#0F766E] p-8 text-white shadow-sm sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Have questions or need support?
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-[#CCFBF1]">
              Reach out to our team for seller verification questions, order
              support, or general marketplace feedback.
            </p>
          </div>
          <Link
            href="/contact"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-10 shrink-0 rounded-lg bg-[#F59E0B] px-5 text-sm font-bold text-[#1F2937] hover:bg-[#D97706]",
            )}
          >
            Contact Us
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
