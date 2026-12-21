"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, Store, User } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadField } from "@/components/auth/ImageUploadField";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiClientError } from "@/lib/api";

interface ProfileDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
}

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),
  profileImage: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" || val.startsWith("https://") || val.startsWith("http://"),
      "Profile image must be a valid URL",
    ),
  phone: z.string().trim().max(30, "Phone number is too long"),
  address: z.string().trim().max(300, "Address is too long"),
  businessName: z.string().trim().max(100, "Business name is too long"),
  businessDescription: z
    .string()
    .trim()
    .max(1000, "Business description is too long"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfileFormClient({
  showBusinessFields = false,
}: {
  showBusinessFields?: boolean;
}) {
  const { refetch: refetchSession } = useAuth();

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      profileImage: "",
      phone: "",
      address: "",
      businessName: "",
      businessDescription: "",
    },
  });

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<ProfileDTO>("/api/profile");
      setEmail(data.email);
      form.reset({
        name: data.name ?? "",
        profileImage: data.profileImage ?? "",
        phone: data.phone ?? "",
        address: data.address ?? "",
        businessName: data.businessName ?? "",
        businessDescription: data.businessDescription ?? "",
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load your profile.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [form]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.get<ProfileDTO>("/api/profile");
        if (!active) return;
        setEmail(data.email);
        form.reset({
          name: data.name ?? "",
          profileImage: data.profileImage ?? "",
          phone: data.phone ?? "",
          address: data.address ?? "",
          businessName: data.businessName ?? "",
          businessDescription: data.businessDescription ?? "",
        });
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load your profile.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [form]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const payload: Record<string, string> = {
        name: values.name,
        profileImage: values.profileImage,
        phone: values.phone,
        address: values.address,
      };
      if (showBusinessFields) {
        payload.businessName = values.businessName;
        payload.businessDescription = values.businessDescription;
      }

      const updated = await api.patch<ProfileDTO>("/api/profile", payload);
      form.reset({
        name: updated.name ?? values.name,
        profileImage: updated.profileImage ?? values.profileImage,
        phone: updated.phone ?? values.phone,
        address: updated.address ?? values.address,
        businessName: updated.businessName ?? values.businessName,
        businessDescription:
          updated.businessDescription ?? values.businessDescription,
      });
      await refetchSession();
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-[480px] rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load profile"
        message={error}
        onRetry={() => void loadProfile()}
      />
    );
  }

  return (
    <Card className="mx-auto max-w-2xl rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-[#1F2937]">
              Profile Settings
            </CardTitle>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Update your personal details
              {showBusinessFields ? " and seller business information" : ""}.
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <FormField
              control={form.control}
              name="profileImage"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-[#1F2937]">
                    Profile Photo
                  </FormLabel>
                  <ImageUploadField
                    value={field.value}
                    onChange={field.onChange}
                    endpoint="/api/upload"
                    label="Upload Photo"
                    rounded="full"
                    helperText="JPEG, PNG, or WebP up to 5 MB."
                    error={fieldState.error?.message}
                  />
                </FormItem>
              )}
            />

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
                        disabled={isSaving}
                        className="h-10 rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-1.5">
                <span className="block text-sm font-semibold text-[#1F2937]">
                  Email Address
                </span>
                <Input
                  value={email}
                  disabled
                  readOnly
                  className="h-10 rounded-lg border-[#E5E7EB] bg-[#FAFAF7] text-[#6B7280]"
                />
              </div>
            </div>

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
                      disabled={isSaving}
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
                    Address
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="Your street address, area, and city..."
                      disabled={isSaving}
                      className="rounded-lg border-[#E5E7EB] bg-white"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showBusinessFields ? (
              <>
                <Separator className="bg-[#E5E7EB]" />

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-base font-bold text-[#1F2937]">
                    <Store className="h-4 w-4 text-[#0F766E]" />
                    Business Details
                  </h3>

                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#1F2937]">
                          Business Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your shop or brand name"
                            disabled={isSaving}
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
                            placeholder="Tell buyers about the items you sell..."
                            disabled={isSaving}
                            className="rounded-lg border-[#E5E7EB] bg-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            ) : null}

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={isSaving}
                className="h-10 rounded-lg bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
