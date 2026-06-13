"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { MailCheck } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  return (
      <Card className="w-full text-center">
        <CardHeader>
          <MailCheck className="mx-auto h-12 w-12 text-primary mb-2" />
          <CardTitle className="text-3xl">Verify your email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-lg text-muted-foreground">
          <p>
            We sent a verification link
            {email ? ` to ${email}` : ""}. Click the link in the email to activate your account.
          </p>
          <p className="text-base">
            Didn&apos;t receive it? Check spam or try signing up again.
          </p>
          <Link href="/login" className="block text-center text-lg text-primary hover:underline">
            Back to sign in
          </Link>
        </CardContent>
      </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthPageShell>
      <Suspense>
        <VerifyEmailContent />
      </Suspense>
    </AuthPageShell>
  );
}
