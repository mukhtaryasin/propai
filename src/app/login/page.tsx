"use client";

import { Suspense } from "react";
import { LogIn } from "lucide-react";
import { SignInForm } from "@/components/auth/sign-in-form";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSearchParams } from "next/navigation";

function LoginContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  return (
    <Card className="w-full">
        <CardHeader className="text-center">
          <LogIn className="mx-auto h-12 w-12 text-primary mb-2" />
          <CardTitle className="text-3xl">Welcome back</CardTitle>
          <p className="text-lg text-muted-foreground">
            Sign in to your PropPilot AI account
          </p>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="mb-4 text-base text-destructive text-center">
              Authentication failed. Please try again.
            </p>
          )}
          <SignInForm />
        </CardContent>
      </Card>
  );
}

export default function LoginPage() {
  return (
    <AuthPageShell>
      <Suspense>
        <LoginContent />
      </Suspense>
    </AuthPageShell>
  );
}
