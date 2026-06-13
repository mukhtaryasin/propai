import { NextResponse } from "next/server";
import { propertyReportRequestSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/rate-limit";
import { invokeSupabaseFunction } from "@/lib/supabase/invoke-function";
import type { PropertyReportContent } from "@/lib/validations/schemas";
import { buildAreaContext } from "@/lib/area/build-area-context";

export async function POST(request: Request) {
  try {
    const allowed = await checkRateLimit("ai-property-report");
    if (!allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = propertyReportRequestSchema.parse(body);

    const areaContext = await buildAreaContext({
      suburb: parsed.suburb,
      state: parsed.state,
      purchasePrice: parsed.purchasePrice,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
    });

    const { data, error, status } = await invokeSupabaseFunction<{
      report: Record<string, unknown>;
      content: PropertyReportContent;
    }>("generate-report", { ...parsed, areaContext });

    if (error) {
      return NextResponse.json({ error }, { status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("AI report error:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}
