"use client";

import {
  CheckCircle2,
  CreditCard,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const REASONS = [
  {
    icon: ShieldCheck,
    title: "Verified Sellers",
    description:
      "Every seller submits business details and verification documents for manual admin approval before listing.",
  },
  {
    icon: CheckCircle2,
    title: "Moderated Listings",
    description:
      "New and edited listings go through moderation so shoppers see accurate details and fair pricing.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description:
      "Pay safely through Stripe Checkout with server-side amount verification and duplicate-payment protection.",
  },
  {
    icon: MessageSquareHeart,
    title: "Community Reviews",
    description:
      "Only buyers with delivered orders can leave one honest review, powering transparent seller trust scores.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    description:
      "Ask Bechedaw Assistant to discover real live listings by budget, condition, or city — never invented items.",
  },
] as const;

export function WhyChooseUs() {
  return (
    <section className="border-y border-[#E5E7EB] bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Built for Trust"
          title="Why Choose Bechedaw.com?"
          subtitle="Thoughtful guardrails that make buying and selling pre-owned goods feel effortless."
        />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason, idx) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="flex h-full gap-4 rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1F2937]">
                    {reason.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                    {reason.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
