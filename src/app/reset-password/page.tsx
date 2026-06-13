"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";
import { MotionButton } from "@/components/motion/motion-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema) as Resolver<ResetPasswordValues>,
    defaultValues: { password: "", confirmPassword: "" },
  });

  const password = watch("password");

  async function onSubmit(values: ResetPasswordValues) {
    setLoading(true);
    setError(null);
    const { error: authError } = await supabase.auth.updateUser({
      password: values.password,
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthPageShell>
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-3xl">Set new password</CardTitle>
            <p className="text-lg text-muted-foreground">
              Choose a strong password for your account.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  className="text-lg"
                  {...register("password")}
                />
                <PasswordStrengthMeter password={password ?? ""} />
                {errors.password && (
                  <p className="text-base text-destructive">{errors.password.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm password</Label>
                <PasswordInput
                  id="confirm"
                  autoComplete="new-password"
                  className="text-lg"
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <p className="text-base text-destructive">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
              {error && <p className="text-base text-destructive">{error}</p>}
              <MotionButton type="submit" className="w-full text-lg" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update password
              </MotionButton>
              <Link href="/login" className="block text-center text-base text-primary hover:underline">
                Back to sign in
              </Link>
            </form>
          </CardContent>
        </Card>
    </AuthPageShell>
  );
}
