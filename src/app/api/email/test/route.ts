import { NextResponse } from "next/server";
import { invokePublicSupabaseFunction } from "@/lib/supabase/invoke-function";

export async function GET() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_E2E_EMAIL_TEST !== "true") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  try {
    const { data, error, status } = await invokePublicSupabaseFunction<{
      data: { id: string };
    }>("send-test-email");

    if (error) {
      return NextResponse.json({ error }, { status });
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send test email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
