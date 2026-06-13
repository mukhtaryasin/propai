"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { Loader2, Mail } from "lucide-react";

type PasswordSettingsFormProps = {
  email: string;
};

export function PasswordSettingsForm({ email }: PasswordSettingsFormProps) {
  const supabase = createClient();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sendingReset, setSendingReset] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema) as Resolver<ResetPasswordValues>,
    defaultValues: { password: "", confirmPassword: "" },
  });

  const password = watch("password");

  async function onSubmit(values: ResetPasswordValues) {
    setMessage(null);
    setError(null);

    const { error: authError } = await supabase.auth.updateUser({
      password: values.password,
    });

    if (authError) {
      setError(authError.message);
      return;
    }

    reset();
    setMessage("Password updated successfully.");
  }

  async function sendResetEmail() {
    setSendingReset(true);
    setMessage(null);
    setError(null);

    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    setSendingReset(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setMessage("Password reset link sent to your email.");
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="new-password">New password</Label>
          <PasswordInput id="new-password" autoComplete="new-password" {...register("password")} />
          <PasswordStrengthMeter password={password ?? ""} />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {message && <p className="text-sm text-primary">{message}</p>}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Update password
        </Button>
      </form>

      <div className="border-t border-border pt-4">
        <p className="mb-3 text-sm text-muted-foreground">
          Prefer email? Send a secure reset link to {email}.
        </p>
        <Button type="button" variant="outline" disabled={sendingReset} onClick={sendResetEmail}>
          {sendingReset ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Mail className="mr-2 h-4 w-4" />
          )}
          Send reset link
        </Button>
      </div>
    </div>
  );
}
