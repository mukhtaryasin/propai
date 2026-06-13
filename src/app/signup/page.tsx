"use client";

import { Suspense } from "react";
import { UserPlus } from "lucide-react";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function SignUpContent() {
  return (
    <Card className="w-full">
        <CardHeader className="text-center">
          <UserPlus className="mx-auto h-12 w-12 text-primary mb-2" />
          <CardTitle className="text-3xl">Create your account</CardTitle>
          <p className="text-lg text-muted-foreground">
            Start researching Australian property investments for free
          </p>
        </CardHeader>
        <CardContent>
          <SignUpForm />
        </CardContent>
      </Card>
  );
}

export default function SignUpPage() {
  return (
    <AuthPageShell>
      <Suspense>
        <SignUpContent />
      </Suspense>
    </AuthPageShell>
  );
}
