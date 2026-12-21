"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  Info,
  Loader2,
  Lock,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { MultiImageUpload } from "@/components/dashboard/MultiImageUpload";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type {
  CategoryItem,
  ListingCondition,
  ListingItem,
  PaginatedResponse,
} from "@/types/marketplace";

const CONDITION_OPTIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const listingFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000, "Description must be at most 3000 characters"),
  categoryId: z.string().trim().min(1, "Please select a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"]),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine((val) => {
      const num = Number(val);
      return Number.isFinite(num) && num > 0;
    }, "Price must be a number greater than 0")
    .refine((val) => Number(val) <= 100_000_000, "Price is too large"),
  location: z
    .string()
    .trim()
    .min(2, "Location must be at least 2 characters")
    .max(100, "Location must be at most 100 characters"),
  images: z
    .array(z.string().url("Invalid image URL"))
    .min(1, "Upload at least 1 image")
    .max(6, "Maximum 6 images allowed"),
});

type ListingFormValues = z.infer<typeof listingFormSchema>;

interface SellerOrderLite {
  id: string;
  listingId: string;
  status: string;
}

export function SellerListingFormClient({
  listingId,
}: {
  listingId?: string;
}) {
  const router = useRouter();
  const isEditMode = Boolean(listingId);

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [existingListing, setExistingListing] = useState<ListingItem | null>(
    null,
  );
  const [isLocked, setIsLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      condition: "used",
      price: "",
      location: "",
      images: [],
    },
  });

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const cats = await api.get<CategoryItem[]>("/api/categories", {
        auth: false,
      });
      setCategories(Array.isArray(cats) ? cats : []);

      if (listingId) {
        const [listingRes, ordersRes] = await Promise.all([
          api.get<ListingItem>(`/api/seller/listings/${listingId}`),
          api
            .get<PaginatedResponse<SellerOrderLite>>(
              "/api/seller/orders?page=1&limit=50",
            )
            .catch(() => null),
        ]);

        setExistingListing(listingRes);

        const activeOrderExists = Boolean(
          ordersRes?.items?.some(
            (order) =>
              order.listingId === listingId &&
              (order.status === "confirmed" || order.status === "shipped"),
          ),
        );
        setIsLocked(activeOrderExists);

        form.reset({
          title: listingRes.title,
          description: listingRes.description,
          categoryId: listingRes.categoryId,
          condition: listingRes.condition,
          price: String(listingRes.price),
          location: listingRes.location,
          images: listingRes.images ?? [],
        });
      }
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load listing form data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [form, listingId]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const cats = await api.get<CategoryItem[]>("/api/categories", {
          auth: false,
        });
        if (!active) return;
        setCategories(Array.isArray(cats) ? cats : []);

        if (listingId) {
          const [listingRes, ordersRes] = await Promise.all([
            api.get<ListingItem>(`/api/seller/listings/${listingId}`),
            api
              .get<PaginatedResponse<SellerOrderLite>>(
                "/api/seller/orders?page=1&limit=50",
              )
              .catch(() => null),
          ]);
          if (!active) return;

          setExistingListing(listingRes);

          const activeOrderExists = Boolean(
            ordersRes?.items?.some(
              (order) =>
                order.listingId === listingId &&
                (order.status === "confirmed" || order.status === "shipped"),
            ),
          );
          setIsLocked(activeOrderExists);

          form.reset({
            title: listingRes.title,
            description: listingRes.description,
            categoryId: listingRes.categoryId,
            condition: listingRes.condition,
            price: String(listingRes.price),
            location: listingRes.location,
            images: listingRes.images ?? [],
          });
        }
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load listing form data.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [form, listingId]);

  const onSubmit = async (values: ListingFormValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const numericPrice = Number(values.price);

      if (isEditMode && listingId) {
        const payload: Record<string, unknown> = {
          description: values.description,
          condition: values.condition,
          location: values.location,
          images: values.images,
        };

        if (!isLocked) {
          payload.title = values.title;
          payload.categoryId = values.categoryId;
          payload.price = numericPrice;
        }

        const wasApproved =
          existingListing?.status === "approved" ||
          existingListing?.status === "active";

        await api.put<ListingItem>(`/api/seller/listings/${listingId}`, payload);
        toast.success(
          wasApproved
            ? "Listing updated and sent back for admin approval"
            : "Listing updated successfully",
        );
      } else {
        await api.post<ListingItem>("/api/seller/listings", {
          title: values.title,
          description: values.description,
          categoryId: values.categoryId,
          condition: values.condition,
          price: numericPrice,
          location: values.location,
          images: values.images,
        });
        toast.success("Submitted for admin approval");
      }

      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      if (
        err instanceof ApiClientError &&
        err.status === 409 &&
        err.message.toLowerCase().includes("title")
      ) {
        setIsLocked(true);
      }
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not save your listing. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-[620px] rounded-xl" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState
          title="Could not load listing form"
          message={loadError}
          onRetry={() => void loadInitialData()}
        />
      </div>
    );
  }

  if (isEditMode && existingListing?.status === "sold") {
    return (
      <div className="mx-auto max-w-2xl">
        <ErrorState
          title="Sold listing cannot be edited"
          message="This item has already been sold and its record is locked to preserve order history."
        />
        <div className="mt-5 flex justify-center">
          <Link
            href="/dashboard/seller/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-lg border-[#E5E7EB] bg-white",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to My Listings
          </Link>
        </div>
      </div>
    );
  }

  const isApproved =
    existingListing?.status === "approved" ||
    existingListing?.status === "active";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B7280] hover:text-[#0F766E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Listings
        </Link>
        {existingListing ? <StatusBadge status={existingListing.status} /> : null}
      </div>

      {isEditMode && isLocked ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
        >
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
          <div>
            <p className="font-bold">Core fields locked due to active order</p>
            <p className="mt-0.5 text-xs leading-relaxed sm:text-sm">
              This listing has a confirmed or shipped order. To protect buyer
              records, <strong>title</strong>, <strong>price</strong>, and{" "}
              <strong>category</strong> cannot be modified. You can still update
              description, condition, location, and photos.
            </p>
          </div>
        </div>
      ) : null}

      {isEditMode && isApproved ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#0F766E]/25 bg-[#CCFBF1]/40 p-4 text-sm text-[#115E59]">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
          <p className="text-xs leading-relaxed sm:text-sm">
            Saving edits to an approved listing will temporarily move it back to{" "}
            <strong>pending</strong> until an admin approves the updated details.
          </p>
        </div>
      ) : null}

      {!isEditMode && categories.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
          <p className="text-xs sm:text-sm">
            No active categories are currently available. Please try again later.
          </p>
        </div>
      ) : null}

      <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-[#1F2937]">
            {isEditMode ? "Edit Listing" : "Create a New Listing"}
          </CardTitle>
          <p className="text-sm text-[#6B7280]">
            {isEditMode
              ? "Update your item details below."
              : "All new listings start as pending and are reviewed by an admin before going live."}
          </p>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
              noValidate
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]">
                      Title
                      {isLocked ? (
                        <Lock className="h-3.5 w-3.5 text-[#D97706]" />
                      ) : null}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. MacBook Air M1 2020 8GB/256GB"
                        disabled={isSubmitting || isLocked}
                        className="h-10 rounded-lg border-[#E5E7EB] bg-white"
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
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]">
                        Category
                        {isLocked ? (
                          <Lock className="h-3.5 w-3.5 text-[#D97706]" />
                        ) : null}
                      </FormLabel>
                      <Select
                        value={field.value}
                        disabled={isSubmitting || isLocked}
                        onValueChange={(val) => field.onChange(val ?? "")}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10 w-full rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]">
                            <SelectValue placeholder="Select a category">
                              {(value: string | null) =>
                                categories.find((c) => c.id === value)?.name ??
                                "Select a category"
                              }
                            </SelectValue>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent align="start" alignItemWithTrigger={false}>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="condition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Condition
                      </FormLabel>
                      <Select
                        value={field.value}
                        disabled={isSubmitting}
                        onValueChange={(val) =>
                          field.onChange((val ?? "used") as ListingCondition)
                        }
                      >
                        <FormControl>
                          <SelectTrigger className="h-10 w-full rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]">
                            <SelectValue>
                              {(value: string | null) =>
                                CONDITION_OPTIONS.find((o) => o.value === value)
                                  ?.label ?? "Used"
                              }
                            </SelectValue>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent align="start" alignItemWithTrigger={false}>
                          {CONDITION_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5 text-sm font-semibold text-[#1F2937]">
                        Price (BDT)
                        {isLocked ? (
                          <Lock className="h-3.5 w-3.5 text-[#D97706]" />
                        ) : null}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          step="any"
                          placeholder="e.g. 55000"
                          disabled={isSubmitting || isLocked}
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
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#1F2937]">
                        Location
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
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={5}
                        placeholder="Describe item condition, age, accessories included, warranty, or flaws..."
                        disabled={isSubmitting}
                        className="rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Clear, honest details help buyers purchase faster.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="images"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Photos (1–6)
                    </FormLabel>
                    <MultiImageUpload
                      value={field.value}
                      onChange={field.onChange}
                      max={6}
                      disabled={isSubmitting}
                      error={fieldState.error?.message}
                    />
                  </FormItem>
                )}
              />

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5">
                <Link
                  href="/dashboard/seller/listings"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 rounded-lg border-[#E5E7EB] bg-white px-5 text-sm font-medium text-[#1F2937]",
                  )}
                >
                  Cancel
                </Link>
                <Button
                  type="submit"
                  disabled={isSubmitting || (!isEditMode && categories.length === 0)}
                  className="h-10 rounded-lg bg-[#0F766E] px-6 text-sm font-bold text-white hover:bg-[#115E59]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {isEditMode ? "Saving Changes..." : "Submitting..."}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {isEditMode ? "Save Changes" : "Submit for Approval"}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
