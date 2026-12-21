"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChevronDown,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(80, "Name must be at most 80 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(120, "Subject must be at most 120 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1500, "Message must be at most 1500 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Email Support",
    value: "support@bechedaw.com",
    helper: "We typically reply within 24 hours",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+880 1700-000000",
    helper: "Sat–Thu, 9:00 AM – 6:00 PM BST",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "Banani, Dhaka 1213, Bangladesh",
    helper: "Community operations hub",
  },
  {
    icon: Clock,
    label: "Seller Verification",
    value: "Within 1–2 Business Days",
    helper: "Reviewed by our admin moderation team",
  },
];

const FAQ_ITEMS = [
  {
    question: "How do I become an approved seller on Bechedaw.com?",
    answer:
      "Select 'I want to Sell' during registration (or apply from your dashboard later) with your business details and an identity document. Once an admin approves your application, you can start creating listings.",
  },
  {
    question: "Why is my newly created listing marked as pending?",
    answer:
      "Every new or edited approved listing goes through admin moderation to keep titles, prices, categories, and photos accurate for buyers. You will receive a notification as soon as it is approved or rejected.",
  },
  {
    question: "How are payments secured?",
    answer:
      "All payments run through Stripe Checkout using amounts calculated directly from our database on the server. Each order gets a unique transaction ID and is protected against duplicate payments.",
  },
  {
    question: "When can I leave a review or request a refund?",
    answer:
      "You can request a refund while an order is confirmed or shipped (subject to admin review). Once an order is marked delivered, you can leave one verified review to contribute to the seller's trust score.",
  },
];

export function ContactClient() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (values: ContactFormValues) => {
    toast.success(
      `Thanks, ${values.name}! Your message has been received. We will follow up at ${values.email}.`,
    );
    form.reset();
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {CONTACT_INFO.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.label}
                className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
              >
                <CardContent className="flex items-start gap-4 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#1F2937] sm:text-base">
                      {item.value}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      {item.helper}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm lg:col-span-7">
          <CardContent className="p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#1F2937]">
              Send Us a Message
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Have feedback, a question about an order, or need help verifying
              your seller account? Fill out the form below.
            </p>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-5"
                noValidate
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#1F2937]">
                          Full Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your name"
                            className="h-10 rounded-lg border-[#E5E7EB] bg-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#1F2937]">
                          Email Address
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            className="h-10 rounded-lg border-[#E5E7EB] bg-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Subject
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="How can we help?"
                          className="h-10 rounded-lg border-[#E5E7EB] bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Message
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={5}
                          placeholder="Share the details of your question or feedback..."
                          className="rounded-lg border-[#E5E7EB] bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="h-10 rounded-lg bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Message
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1F2937]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-[#6B7280] sm:text-sm">
              Quick answers about buying, selling, and safety on Bechedaw.com.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB]">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-trigger-${idx}`;
            return (
              <div key={faq.question}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#1F2937] transition-colors hover:bg-[#FAFAF7] sm:text-base"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#0F766E] transition-transform duration-200",
                      isOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 pb-4 text-sm leading-relaxed text-[#6B7280]"
                  >
                    {faq.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
