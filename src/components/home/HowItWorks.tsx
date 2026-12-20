"use client";

import { Search, ShieldCheck, Star, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create an Account",
    description:
      "Sign up in seconds as a buyer or apply as a verified seller with your shop details.",
  },
  {
    number: "02",
    icon: Search,
    title: "List or Browse",
    description:
      "Post pre-owned items for admin approval, or search curated categories with smart filters.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Secure Transaction",
    description:
      "Complete checkout safely with Stripe and track every step from confirmation to shipping.",
  },
  {
    number: "04",
    icon: Star,
    title: "Receive & Review",
    description:
      "Confirm delivery once your item arrives and leave an honest review for the community.",
  },
] as const;

export function HowItWorks() {
  return (
    <section className="border-y border-[#E5E7EB] bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Simple Process"
          title="How Bechedaw.com Works"
          subtitle="Four straightforward steps to buy and sell pre-owned goods with confidence."
        />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="group flex h-full flex-col rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/40 hover:bg-white hover:shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-extrabold text-[#F59E0B]">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#1F2937]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
