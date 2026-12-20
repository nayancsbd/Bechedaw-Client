"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Circle, Loader2, ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadField } from "@/components/auth/ImageUploadField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Logo } from "@/components/shared/Logo";
import { PageLoader } from "@/components/shared/PageLoader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiClientError, clearAccessToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name must be at most 80 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must include at least one lowercase letter"),
    profileImage: z.string().optional(),
    role: z.enum(["user", "seller"]),
    businessName: z.string().optional(),
    businessDescription: z.string().optional(),
    nidOrDocument: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.role === "seller") {
      if (!values.businessName || values.businessName.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["businessName"],
          message: "Business name must be at least 2 characters",
        });
      }
      if (
        !values.businessDescription ||
        values.businessDescription.trim().length < 10
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["businessDescription"],
          message: "Business description must be at least 10 characters",
        });
      }
      if (!values.nidOrDocument || values.nidOrDocument.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["nidOrDocument"],
          message: "Please upload your NID or verification document",
        });
      }
    }
  });

type RegisterValues = z.infer<typeof registerSchema>;

function getRoleDashboard(role: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, role, isPending, refetch } = useAuth();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      profileImage: "",
      role: "user",
      businessName: "",
      businessDescription: "",
      nidOrDocument: "",
    },
    mode: "onChange",
  });

  const passwordValue = useWatch({ control, name: "password" }) ?? "";
  const selectedRole = useWatch({ control, name: "role" });
  const profileImage = useWatch({ control, name: "profileImage" }) ?? "";
  const nidOrDocument = useWatch({ control, name: "nidOrDocument" }) ?? "";

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      router.replace(getRoleDashboard(role));
    }
  }, [isAuthenticated, isPending, role, router]);

  const rules = [
    { label: "At least 6 characters", ok: passwordValue.length >= 6 },
    { label: "One uppercase letter (A-Z)", ok: /[A-Z]/.test(passwordValue) },
    { label: "One lowercase letter (a-z)", ok: /[a-z]/.test(passwordValue) },
  ];

  const onSubmit = async (values: RegisterValues) => {
    try {
      clearAccessToken();
      const signUpPayload = {
        name: values.name,
        email: values.email.toLowerCase(),
        password: values.password,
        role: values.role,
        ...(values.profileImage ? { image: values.profileImage } : {}),
      };

      const { error } = await authClient.signUp.email(signUpPayload);

      if (error) {
        const msg = error.message || "Could not create your account.";
        const lower = msg.toLowerCase();
        if (lower.includes("exist") || lower.includes("duplicate")) {
          setError("email", {
            message: "An account with this email already exists.",
          });
          toast.error("An account with this email already exists.");
          return;
        }
        toast.error(msg);
        return;
      }

      if (values.role === "seller") {
        clearAccessToken();
        try {
          await api.post("/api/seller-applications", {
            businessName: values.businessName!.trim(),
            businessDescription: values.businessDescription!.trim(),
            nidOrDocument: values.nidOrDocument!.trim(),
          });
        } catch (appErr) {
          const msg =
            appErr instanceof ApiClientError
              ? appErr.message
              : "Account created, but we could not submit your seller application. Please complete it from your dashboard.";
          toast.warning(msg);
          await refetch();
          router.replace("/dashboard/seller");
          return;
        }

        await refetch();
        toast.success(
          "Seller account created! Your application is pending admin approval.",
        );
        router.replace("/dashboard/seller");
        return;
      }

      await refetch();
      toast.success("Welcome to Bechedaw.com! Your account is ready.");
      router.replace("/dashboard/user");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong during registration.",
      );
    }
  };

  if (isPending || isAuthenticated) {
    return <PageLoader label="Checking session..." fullScreen />;
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
      <Card className="w-full rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <CardHeader className="items-center space-y-2 pb-2 text-center">
          <Logo size="md" />
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
            Create your account
          </h1>
          <p className="text-sm text-[#6B7280]">
            Join the community marketplace for trusted pre-owned goods.
          </p>
        </CardHeader>

        <CardContent className="p-6 pt-4">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-[#1F2937]">
                How do you want to use Bechedaw?
              </Label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setValue("role", "user", { shouldValidate: true })}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                    selectedRole === "user"
                      ? "border-[#0F766E] bg-[#CCFBF1]/35 ring-1 ring-[#0F766E]"
                      : "border-[#E5E7EB] bg-white hover:border-[#0F766E]/50",
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                    <ShoppingBag className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1F2937]">
                      I want to Buy
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      Browse deals, wishlist items, and order safely.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setValue("role", "seller", { shouldValidate: true })
                  }
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                    selectedRole === "seller"
                      ? "border-[#0F766E] bg-[#CCFBF1]/35 ring-1 ring-[#0F766E]"
                      : "border-[#E5E7EB] bg-white hover:border-[#0F766E]/50",
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                    <Store className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1F2937]">
                      I want to Sell
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      Apply as a verified seller and list your items.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Ayesha Rahman"
                  aria-invalid={Boolean(errors.name)}
                  className="h-10 rounded-lg"
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className="h-10 rounded-lg"
                  {...register("email")}
                />
                {errors.email ? (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                placeholder="Create a password"
                aria-invalid={Boolean(errors.password)}
                className="h-10 rounded-lg"
                {...register("password")}
              />
              <ul className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-3">
                {rules.map((rule) => (
                  <li
                    key={rule.label}
                    className={cn(
                      "flex items-center gap-1.5 text-xs",
                      rule.ok ? "text-[#16A34A]" : "text-[#6B7280]",
                    )}
                  >
                    {rule.ok ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <Label>Profile Photo (Optional)</Label>
              <ImageUploadField
                value={profileImage}
                onChange={(url) =>
                  setValue("profileImage", url, { shouldValidate: true })
                }
                endpoint="/api/upload/public"
                label="Upload Photo"
                rounded="full"
              />
            </div>

            {selectedRole === "seller" ? (
              <div className="space-y-4 rounded-xl border border-[#F59E0B]/35 bg-[#FEF3C7]/25 p-4">
                <div>
                  <h2 className="text-sm font-bold text-[#1F2937]">
                    Seller Application Details
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    An admin will review your details before you can publish
                    listings.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="businessName">Business / Shop Name</Label>
                  <Input
                    id="businessName"
                    placeholder="e.g. TechHaven Dhaka"
                    aria-invalid={Boolean(errors.businessName)}
                    className="h-10 rounded-lg bg-white"
                    {...register("businessName")}
                  />
                  {errors.businessName ? (
                    <p className="text-xs font-medium text-[#DC2626]">
                      {errors.businessName.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="businessDescription">
                    Business Description
                  </Label>
                  <Textarea
                    id="businessDescription"
                    rows={3}
                    placeholder="Tell buyers what kinds of pre-owned goods you sell..."
                    aria-invalid={Boolean(errors.businessDescription)}
                    className="rounded-lg bg-white"
                    {...register("businessDescription")}
                  />
                  {errors.businessDescription ? (
                    <p className="text-xs font-medium text-[#DC2626]">
                      {errors.businessDescription.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label>NID or Verification Document</Label>
                  <ImageUploadField
                    value={nidOrDocument}
                    onChange={(url) =>
                      setValue("nidOrDocument", url, { shouldValidate: true })
                    }
                    endpoint="/api/upload/public"
                    label="Upload Document"
                    helperText="Clear photo of your NID, trade license, or student ID (max 5 MB)."
                    error={errors.nidOrDocument?.message}
                  />
                </div>
              </div>
            ) : null}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : selectedRole === "seller" ? (
                "Create Seller Account"
              ) : (
                "Create Account"
              )}
            </Button>

            <p className="text-center text-sm text-[#6B7280]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#0F766E] hover:underline"
              >
                Login
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
