"use client";

import { createClient } from "@/lib/supabase/client";
import { GoogleIcon } from "@/components/auth/google-icon";
import { MotionButton } from "@/components/motion/motion-button";

type GoogleSignInButtonProps = {
  redirectTo?: string;
  label?: string;
};

export function GoogleSignInButton({
  redirectTo = "/dashboard",
  label = "Sign in with Google",
}: GoogleSignInButtonProps) {
  const supabase = createClient();

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      },
    });
  }

  return (
    <MotionButton
      type="button"
      variant="outline"
      className="w-full gap-3 text-lg"
      onClick={signInWithGoogle}
    >
      <GoogleIcon className="h-5 w-5 shrink-0" />
      {label}
    </MotionButton>
  );
}
