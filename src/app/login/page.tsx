"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Logo } from "@/components/shared/Logo";
import { PageLoader } from "@/components/shared/PageLoader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { clearAccessToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

function getSafeCallbackUrl(raw: string | null): string | null {
  if (!raw) return null;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return null;
}

function getRoleDashboard(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18a11.01 11.01 0 0 0 0 9.86l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const { isAuthenticated, role, isPending, refetch } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      router.replace(callbackUrl ?? getRoleDashboard(role));
    }
  }, [callbackUrl, isAuthenticated, isPending, role, router]);

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    clearAccessToken();

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email.toLowerCase(),
        password: values.password,
      });

      if (error) {
        const msg = (error.message || "").toLowerCase();
        if (error.status === 403 || msg.includes("banned")) {
          const bannedMsg =
            "Your account has been banned. Please contact support for assistance.";
          setFormError(bannedMsg);
          toast.error(bannedMsg);
          return;
        }
        const invalidMsg = "Invalid email or password. Please try again.";
        setFormError(invalidMsg);
        toast.error(invalidMsg);
        return;
      }

      clearAccessToken();
      await refetch();
      const signedInRole =
        (data?.user as { role?: string } | undefined)?.role ?? "user";
      toast.success("Logged in successfully!");
      router.replace(callbackUrl ?? getRoleDashboard(signedInRole));
    } catch {
      const fallback = "Unable to log in right now. Please try again.";
      setFormError(fallback);
      toast.error(fallback);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${origin}${callbackUrl ?? "/dashboard"}`,
        errorCallbackURL: `${origin}/login`,
      });
      if (result?.error) {
        toast.error(
          result.error.message || "Google sign-in is not configured right now.",
        );
      }
    } catch {
      toast.error("Google sign-in failed. Please use email and password.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  if (isPending || isAuthenticated) {
    return <PageLoader label="Checking session..." fullScreen />;
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <Card className="w-full rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <CardHeader className="items-center space-y-2 pb-2 text-center">
          <Logo size="md" />
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
            Welcome back
          </h1>
          <p className="text-sm text-[#6B7280]">
            Sign in to manage your orders, wishlist, or listings.
          </p>
        </CardHeader>

        <CardContent className="space-y-5 p-6 pt-4">
          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#DC2626]/25 bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
            >
              {formError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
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

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                className="h-10 rounded-lg"
                {...register("password")}
              />
              {errors.password ? (
                <p className="text-xs font-medium text-[#DC2626]">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="relative flex items-center py-1">
            <Separator className="flex-1" />
            <span className="px-3 text-xs text-[#6B7280]">or</span>
            <Separator className="flex-1" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isGoogleLoading}
            onClick={() => void handleGoogleSignIn()}
            className="h-10 w-full rounded-lg border-[#E5E7EB] text-sm font-medium text-[#1F2937] hover:bg-[#F3F4F2]"
          >
            {isGoogleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon className="h-4 w-4" />
            )}
            Continue with Google
          </Button>

          <p className="text-center text-sm text-[#6B7280]">
            New to Bechedaw?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#0F766E] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading login..." fullScreen />}>
      <LoginFormContent />
    </Suspense>
  );
}
