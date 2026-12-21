import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us | Bechedaw.com",
  description:
    "Get in touch with the Bechedaw.com team for buyer support, seller verification help, or marketplace feedback.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          Support
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1F2937] sm:text-3xl">
          Contact Bechedaw.com
        </h1>
        <p className="max-w-2xl text-sm text-[#6B7280] sm:text-base">
          Reach our community support team anytime or browse the quick FAQs
          below for instant answers.
        </p>
      </div>

      <ContactClient />
    </div>
  );
}
