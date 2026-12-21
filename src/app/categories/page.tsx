import type { Metadata } from "next";
import { CategoriesGridClient } from "@/components/categories/CategoriesGridClient";

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description:
    "Browse all active pre-owned categories on Bechedaw.com and discover great second-hand deals.",
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8 flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
          Shop by Department
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1F2937] sm:text-3xl">
          All Categories
        </h1>
        <p className="max-w-2xl text-sm text-[#6B7280] sm:text-base">
          Choose a category to explore moderated pre-owned listings with live
          search, price, condition, and location filters.
        </p>
      </div>

      <CategoriesGridClient />
    </div>
  );
}
