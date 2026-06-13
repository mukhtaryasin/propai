"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validations/auth";
import { MotionButton } from "@/components/motion/motion-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { Loader2, Mail } from "lucide-react";

function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema) as Resolver<ForgotPasswordValues>,
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    setLoading(true);
    setError(null);
    const { error: authError } = await supabase.auth.resetPasswordForEmail(
      values.email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      }
    );
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
        <Card className="w-full text-center">
          <CardHeader>
            <Mail className="mx-auto h-12 w-12 text-primary mb-2" />
            <CardTitle className="text-3xl">Check your email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-lg text-muted-foreground">
            <p>We sent a password reset link. Click the link in the email to set a new password.</p>
            <Link href="/login" className="text-primary hover:underline">
              Back to sign in
            </Link>
          </CardContent>
        </Card>
    );
  }

  return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-3xl">Forgot password</CardTitle>
          <p className="text-lg text-muted-foreground">
            Enter your email and we&apos;ll send a reset link.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" className="text-lg" {...register("email")} />
              {errors.email && (
                <p className="text-base text-destructive">{errors.email.message}</p>
              )}
            </div>
            {error && <p className="text-base text-destructive">{error}</p>}
            <MotionButton type="submit" className="w-full text-lg" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send reset link
            </MotionButton>
            <Link href="/login" className="block text-center text-base text-primary hover:underline">
              Back to sign in
            </Link>
          </form>
        </CardContent>
      </Card>
  );
}

export default function ForgotPasswordPage() {
  return (
    <AuthPageShell>
      <Suspense>
        <ForgotPasswordForm />
      </Suspense>
    </AuthPageShell>
  );
}
