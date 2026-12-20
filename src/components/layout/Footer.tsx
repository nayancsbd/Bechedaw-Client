"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

type NewsletterValues = z.infer<typeof newsletterSchema>;

function XSocialIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 21.5v-8h2.7l.4-3.1h-3.1V8.4c0-.9.3-1.5 1.6-1.5h1.6V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.2H7.6v3.1h2.7v8h3.2z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 13.02c0-3.28-1.75-4.81-4.08-4.81-1.88 0-2.72 1.03-3.19 1.76V8.5H9.8c.04 1 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.47v5.9h3.43v-6.48z" />
    </svg>
  );
}

export function Footer() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  const onSubscribe = (values: NewsletterValues) => {
    toast.success(`Subscribed ${values.email} to Bechedaw updates!`);
    reset();
  };

  return (
    <footer className="mt-16 border-t border-[#E5E7EB] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Logo size="md" />
          <p className="text-sm leading-relaxed text-[#6B7280]">
            Bangladesh&apos;s trusted community marketplace for buying and selling
            verified pre-owned goods safely.
          </p>
          <div className="flex items-center gap-2.5">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow Bechedaw on X"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#1F2937] transition-colors hover:border-[#0F766E] hover:bg-[#CCFBF1]/40 hover:text-[#0F766E]"
            >
              <XSocialIcon className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow Bechedaw on Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#1F2937] transition-colors hover:border-[#0F766E] hover:bg-[#CCFBF1]/40 hover:text-[#0F766E]"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow Bechedaw on Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#1F2937] transition-colors hover:border-[#0F766E] hover:bg-[#CCFBF1]/40 hover:text-[#0F766E]"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow Bechedaw on LinkedIn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#1F2937] transition-colors hover:border-[#0F766E] hover:bg-[#CCFBF1]/40 hover:text-[#0F766E]"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#1F2937]">Quick Links</h3>
          <ul className="mt-3.5 space-y-2.5 text-sm text-[#6B7280]">
            <li>
              <Link href="/" className="hover:text-[#0F766E]">
                Home
              </Link>
            </li>
            <li>
              <Link href="/listings" className="hover:text-[#0F766E]">
                Browse Listings
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-[#0F766E]">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/become-seller" className="hover:text-[#0F766E]">
                Become a Seller
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#1F2937]">Company & Support</h3>
          <ul className="mt-3.5 space-y-2.5 text-sm text-[#6B7280]">
            <li>
              <Link href="/about" className="hover:text-[#0F766E]">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#0F766E]">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/about#terms" className="hover:text-[#0F766E]">
                Terms & Privacy
              </Link>
            </li>
            <li className="flex items-center gap-2 pt-1 text-xs">
              <Mail className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>support@bechedaw.com</span>
            </li>
            <li className="flex items-center gap-2 text-xs">
              <Phone className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-2 text-xs">
              <MapPin className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>Banani, Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#1F2937]">Stay Updated</h3>
          <p className="mt-2 text-sm text-[#6B7280]">
            Get featured pre-owned deals and community tips in your inbox.
          </p>
          <form
            onSubmit={handleSubmit(onSubscribe)}
            noValidate
            className="mt-4 space-y-2"
          >
            <Input
              type="email"
              placeholder="you@example.com"
              aria-label="Newsletter email"
              aria-invalid={Boolean(errors.email)}
              className="h-10 rounded-lg border-[#E5E7EB] bg-[#FAFAF7]"
              {...register("email")}
            />
            {errors.email ? (
              <p className="text-xs font-medium text-[#DC2626]">
                {errors.email.message}
              </p>
            ) : null}
            <Button
              type="submit"
              className="h-10 w-full rounded-lg bg-[#0F766E] font-semibold text-white hover:bg-[#115E59]"
            >
              Subscribe
            </Button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#E5E7EB] bg-[#FAFAF7]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#6B7280] sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <p>Fresh Market community marketplace for pre-owned goods.</p>
        </div>
      </div>
    </footer>
  );
}
