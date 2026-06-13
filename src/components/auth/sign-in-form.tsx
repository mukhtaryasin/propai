"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import { signInSchema, type SignInValues } from "@/lib/validations/auth";
import { MotionButton } from "@/components/motion/motion-button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/auth/password-input";
import { Label } from "@/components/ui/label";
import { AuthOAuthSection } from "@/components/auth/auth-oauth-section";
import { Loader2 } from "lucide-react";
import { useState } from "react";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema) as Resolver<SignInValues>,
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: SignInValues) {
    setLoading(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    setLoading(false);
    if (authError) {
      if (authError.message.toLowerCase().includes("email not confirmed")) {
        setError("Please verify your email before signing in.");
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      setError(authError.message);
      return;
    }
    router.push(redirect);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
            type="email"
            autoComplete="email"
            className="text-lg"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-base text-destructive">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="signin-password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-base text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="signin-password"
            autoComplete="current-password"
            className="text-lg"
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="text-base text-destructive">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>
        {error && <p className="text-base text-destructive">{error}</p>}
        <MotionButton type="submit" className="w-full text-lg" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Sign in with email
        </MotionButton>
      </form>

      <AuthOAuthSection redirectTo={redirect} googleLabel="Sign in with Google" />

      <p className="text-center text-base text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href={`/signup${redirect !== "/dashboard" ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}
          prefetch
          className="font-medium text-primary hover:underline"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}
