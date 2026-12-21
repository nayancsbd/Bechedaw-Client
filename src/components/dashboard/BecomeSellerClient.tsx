"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  CheckCircle2,
  Clock,
  Loader2,
  ShoppingBag,
  Store,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadField } from "@/components/auth/ImageUploadField";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { SellerStatus, UserRole } from "@/types/marketplace";

interface SellerApplication {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  reviewedAt?: string;
  createdAt: string;
}

interface ApplicationMeResponse {
  role: UserRole;
  sellerStatus: SellerStatus | null;
  application: SellerApplication | null;
}

const applicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name must be at most 100 characters"),
  businessDescription: z
    .string()
    .trim()
    .min(10, "Business description must be at least 10 characters")
    .max(1000, "Business description must be at most 1000 characters"),
  nidOrDocument: z
    .string()
    .trim()
    .url("Please upload your NID or verification document image"),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

export function BecomeSellerClient() {
  const router = useRouter();
  const { refetch: refetchSession } = useAuth();

  const [statusData, setStatusData] = useState<ApplicationMeResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      businessName: "",
      businessDescription: "",
      nidOrDocument: "",
    },
  });

  const loadStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<ApplicationMeResponse>(
        "/api/seller-applications/me",
      );
      if (
        result.sellerStatus === "approved" ||
        result.application?.status === "approved"
      ) {
        router.replace("/dashboard/seller");
        return;
      }
      setStatusData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load seller application status.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await api.get<ApplicationMeResponse>(
          "/api/seller-applications/me",
        );
        if (!active) return;
        if (
          result.sellerStatus === "approved" ||
          result.application?.status === "approved"
        ) {
          router.replace("/dashboard/seller");
          return;
        }
        setStatusData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load seller application status.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [router]);

  const onSubmit = async (values: ApplicationFormValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const created = await api.post<SellerApplication>(
        "/api/seller-applications",
        {
          businessName: values.businessName,
          businessDescription: values.businessDescription,
          nidOrDocument: values.nidOrDocument,
        },
      );
      toast.success("Application submitted! Our team will review it soon.");
      setStatusData({
        role: "seller",
        sellerStatus: "pending",
        application: created,
      });
      await refetchSession();
      form.reset();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit your seller application.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load application status"
        message={error}
        onRetry={() => void loadStatus()}
      />
    );
  }

  const latest = statusData?.application ?? null;
  const isPending =
    statusData?.sellerStatus === "pending" || latest?.status === "pending";
  const isRejected =
    statusData?.sellerStatus === "rejected" || latest?.status === "rejected";

  if (isPending && latest) {
    return (
      <Card className="mx-auto max-w-2xl rounded-xl border border-[#F59E0B]/30 bg-white shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
            <Clock className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="mb-3 flex justify-center">
            <StatusBadge status="pending" />
          </div>
          <h2 className="text-2xl font-bold text-[#1F2937]">
            Application Under Review
          </h2>
          <p className="mt-2 text-sm text-[#6B7280]">
            Thank you for applying to sell on Bechedaw.com. An admin is
            reviewing your submission and you will be notified as soon as it is
            approved.
          </p>

          <div className="mt-6 space-y-3 rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] p-5 text-left text-sm">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                Business Name
              </span>
              <p className="mt-0.5 font-bold text-[#1F2937]">
                {latest.businessName}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                Description
              </span>
              <p className="mt-0.5 text-[#374151]">
                {latest.businessDescription}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                Submitted On
              </span>
              <p className="mt-0.5 text-[#374151]">
                {format(new Date(latest.createdAt), "MMM d, yyyy")}
              </p>
            </div>
            {latest.nidOrDocument ? (
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Verification Document
                </span>
                <div className="relative mt-2 h-32 w-48 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
                  <Image
                    src={latest.nidOrDocument}
                    alt="Uploaded verification document"
                    fill
                    sizes="192px"
                    className="object-cover"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex justify-center">
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]",
              )}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Browse Marketplace
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {isRejected && latest ? (
        <Card className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] shadow-sm">
          <CardContent className="flex items-start gap-3 p-5">
            <XCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-[#991B1B]">
                  Previous Application Rejected
                </p>
                <StatusBadge status="rejected" />
              </div>
              <p className="text-[#7F1D1D]">
                Your application for &quot;{latest.businessName}&quot; was not
                approved. You can update your details and re-apply below.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-[#1F2937]">
                Become a Verified Seller
              </CardTitle>
              <p className="mt-0.5 text-sm text-[#6B7280]">
                Submit your business details and identity document for admin
                approval.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-6 grid grid-cols-1 gap-3 rounded-lg border border-[#0F766E]/20 bg-[#CCFBF1]/35 p-4 text-xs text-[#115E59] sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />
              <span>List pre-owned items</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />
              <span>Track sales & revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />
              <span>Stripe payouts history</span>
            </div>
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Business or Store Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Dhaka Tech Hub"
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
                name="businessDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Business Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="Describe what kind of pre-owned goods you plan to sell and your location..."
                        disabled={isSubmitting}
                        className="rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nidOrDocument"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      NID / Verification Document
                    </FormLabel>
                    <ImageUploadField
                      value={field.value}
                      onChange={field.onChange}
                      endpoint="/api/upload"
                      label="Upload Document"
                      helperText="Clear photo of your NID, trade license, or student ID (JPEG, PNG, WebP up to 5 MB)."
                      error={fieldState.error?.message}
                    />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg bg-[#0F766E] text-sm font-bold text-white hover:bg-[#115E59]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  <>
                    <Store className="h-4 w-4" />
                    Submit Seller Application
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
