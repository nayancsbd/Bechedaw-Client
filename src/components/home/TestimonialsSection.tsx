"use client";

import { Quote, Star } from "lucide-react";
import { motion } from "motion/react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useFetch } from "@/hooks/useFetch";

interface TestimonialItem {
  id: string;
  rating: number;
  comment: string;
  listingTitle: string;
  createdAt: string;
  reviewer: {
    name: string;
    image: string;
  };
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TestimonialsSection() {
  const { data, isLoading, error } = useFetch<TestimonialItem[]>(
    "/api/reviews/testimonials?limit=6",
    { auth: false },
  );

  if (isLoading || error || !data || data.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        align="center"
        eyebrow="Verified Feedback"
        title="What Our Community Says"
        subtitle="Honest reviews left by real buyers after their orders were delivered."
      />

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className="h-full"
          >
            <Card className="flex h-full flex-col rounded-xl border border-[#E5E7EB] bg-white py-0 shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
              <CardContent className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className={`h-4 w-4 ${
                          starIdx < item.rating
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-[#E5E7EB]"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Quote className="h-4 w-4 text-[#0F766E]/40" aria-hidden="true" />
                </div>

                <p className="flex-1 text-sm leading-relaxed text-[#1F2937]">
                  &ldquo;{item.comment}&rdquo;
                </p>

                <div className="mt-5 flex items-center gap-3 border-t border-[#E5E7EB] pt-4">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={item.reviewer.image} alt={item.reviewer.name} />
                    <AvatarFallback className="bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                      {getInitials(item.reviewer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1F2937]">
                      {item.reviewer.name}
                    </p>
                    <p className="truncate text-xs text-[#6B7280]">
                      Purchased: {item.listingTitle}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
