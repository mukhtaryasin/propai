"use client";

import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

type AuthOAuthSectionProps = {
  redirectTo?: string;
  googleLabel?: string;
};

export function AuthOAuthSection({
  redirectTo,
  googleLabel = "Sign in with Google",
}: AuthOAuthSectionProps) {
  return (
    <>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-base">
          <span className="bg-card px-3 text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <GoogleSignInButton redirectTo={redirectTo} label={googleLabel} />
    </>
  );
}
