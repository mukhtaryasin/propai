import { NextResponse } from "next/server";
import { emailReportRequestSchema } from "@/lib/validations/schemas";
import { invokeSupabaseFunction } from "@/lib/supabase/invoke-function";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    emailReportRequestSchema.parse(body);

    const { data, error, status } = await invokeSupabaseFunction<{
      success: boolean;
      id: string;
    }>("send-report-email", body);

    if (error) {
      return NextResponse.json({ error }, { status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    );
  }
}
