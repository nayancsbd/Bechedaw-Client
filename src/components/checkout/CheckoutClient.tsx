"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ListingItem } from "@/types/marketplace";

const shippingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .min(6, "Phone number must be at least 6 characters")
    .max(30, "Phone number is too long"),
  address: z
    .string()
    .trim()
    .min(5, "Address must be at least 5 characters")
    .max(300, "Address is too long"),
  city: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters")
    .max(80, "City is too long"),
  postalCode: z
    .string()
    .trim()
    .min(3, "Postal code must be at least 3 characters")
    .max(20, "Postal code is too long"),
});

type ShippingFormValues = z.infer<typeof shippingSchema>;

interface ProfileResponse {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

interface OrderCreatedResponse {
  id: string;
  amount: number;
  status: string;
  paymentStatus: string;
}

interface CheckoutSessionResponse {
  url: string;
  sessionId: string;
  transactionId: string;
  reused: boolean;
}

export function CheckoutClient({ listingId }: { listingId: string }) {
  const { user, isAdmin, isPending: isAuthPending } = useAuth();

  const [listing, setListing] = useState<ListingItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ShippingFormValues>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
    },
  });

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const [listingResult, profileResult] = await Promise.allSettled([
          api.get<ListingItem>(`/api/listings/${listingId}`, { auth: false }),
          api.get<ProfileResponse>("/api/profile"),
        ]);

        if (!active) return;

        if (listingResult.status === "rejected") {
          const err = listingResult.reason;
          if (err instanceof ApiClientError) {
            setLoadError(err.message);
          } else {
            setLoadError("Could not load listing details for checkout.");
          }
          return;
        }

        const item = listingResult.value;
        setListing(item);

        if (profileResult.status === "fulfilled" && profileResult.value) {
          const profile = profileResult.value;
          form.reset({
            fullName: profile.name || "",
            phone: profile.phone || "",
            address: profile.address || "",
            city: "",
            postalCode: "",
          });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, [form, listingId]);

  const onSubmit = async (values: ShippingFormValues) => {
    if (!listing || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const order = await api.post<OrderCreatedResponse>("/api/orders", {
        listingId: listing.id,
        shippingAddress: {
          fullName: values.fullName,
          phone: values.phone,
          address: values.address,
          city: values.city,
          postalCode: values.postalCode,
        },
      });

      if (!order?.id) {
        throw new Error("Order could not be created. Please try again.");
      }

      const checkout = await api.post<CheckoutSessionResponse>(
        "/api/payments/checkout",
        { orderId: order.id },
      );

      if (!checkout?.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.assign(checkout.url);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not start checkout. Please try again.";
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  if (isLoading || isAuthPending) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="h-[460px] rounded-xl lg:col-span-7" />
          <Skeleton className="h-[340px] rounded-xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Cannot proceed to checkout"
          message={loadError ?? "This listing is unavailable for purchase."}
        />
        <div className="mt-6 flex justify-center">
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-lg border-[#E5E7EB] bg-white text-[#1F2937]",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Purchasing disabled for admins"
          message="Admin accounts cannot place orders. Switch to a buyer or seller account to make a purchase."
        />
        <div className="mt-6 flex justify-center">
          <Link
            href={`/listings/${listing.id}`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-lg border-[#E5E7EB] bg-white text-[#1F2937]",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Listing
          </Link>
        </div>
      </div>
    );
  }

  if (user?.id === listing.sellerId) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Cannot buy your own listing"
          message="You are the seller of this item. Sellers cannot purchase their own listings."
        />
        <div className="mt-6 flex justify-center">
          <Link
            href={`/listings/${listing.id}`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-lg border-[#E5E7EB] bg-white text-[#1F2937]",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Listing
          </Link>
        </div>
      </div>
    );
  }

  if (listing.status !== "approved" && listing.status !== "active") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="Listing unavailable"
          message="This item has already been sold or is no longer available for purchase."
        />
        <div className="mt-6 flex justify-center">
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-lg border-[#E5E7EB] bg-white text-[#1F2937]",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Explore Similar Items
          </Link>
        </div>
      </div>
    );
  }

  const imageSrc = listing.images?.[0] || "/file.svg";
  const sellerName = listing.seller?.businessName || listing.seller?.name || "Seller";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6">
        <Link
          href={`/listings/${listing.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B7280] transition-colors hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Listing
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1F2937] sm:text-3xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Enter your shipping details and complete payment securely with Stripe.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm lg:col-span-7">
          <CardContent className="p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#1F2937]">
              Shipping Details
            </h2>
            <p className="mt-1 text-xs text-[#6B7280] sm:text-sm">
              Where should the seller deliver this item?
            </p>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-5"
                noValidate
              >
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Rahim Uddin"
                          disabled={isSubmitting}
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
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="e.g. 01711-000000"
                          disabled={isSubmitting}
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
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Street Address
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="House, road, flat/floor, area..."
                          disabled={isSubmitting}
                          className="rounded-lg border-[#E5E7EB] bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#1F2937]">
                          City
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Dhaka"
                            disabled={isSubmitting}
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
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#1F2937]">
                          Postal Code
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. 1213"
                            disabled={isSubmitting}
                            className="h-10 rounded-lg border-[#E5E7EB] bg-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 h-11 w-full rounded-lg bg-[#0F766E] text-sm font-bold text-white shadow-sm hover:bg-[#115E59]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Redirecting to Stripe...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      Pay securely with Stripe
                    </>
                  )}
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-xs text-[#6B7280]">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  Final price is verified directly from the server before payment.
                </p>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm lg:sticky lg:top-24 lg:col-span-5">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-[#1F2937]">Order Summary</h2>

            <div className="mt-4 flex gap-4">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
                <Image
                  src={imageSrc}
                  alt={listing.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-bold leading-snug text-[#1F2937]">
                  {listing.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <ConditionBadge condition={listing.condition} />
                  <span className="text-xs text-[#6B7280]">
                    {listing.categoryName}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#6B7280]">
              <span className="inline-flex items-center gap-1">
                <Store className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                {sellerName}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                {listing.location}
              </span>
            </div>

            <Separator className="my-5 bg-[#E5E7EB]" />

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-[#6B7280]">
                <span>Item Price</span>
                <PriceTag amount={listing.price} size="sm" />
              </div>
              <div className="flex items-center justify-between text-[#6B7280]">
                <span>Platform Fee</span>
                <span className="font-medium text-[#16A34A]">Free</span>
              </div>
            </div>

            <Separator className="my-4 bg-[#E5E7EB]" />

            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-[#1F2937]">Total</span>
              <PriceTag amount={listing.price} size="lg" />
            </div>
            <p className="mt-2 text-xs text-[#6B7280]">
              Amount charged on Stripe is calculated automatically from the
              server using the configured exchange rate.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
