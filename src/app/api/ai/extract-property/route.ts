import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { propertyUrlSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/rate-limit";
import { fetchPropertyPageText } from "@/lib/property/fetch-listing-page";
import type { ExtractedProperty } from "@/lib/validations/schemas";

async function parseFunctionErrorBody(error: unknown): Promise<string | null> {
  if (!(error instanceof Error) || error.name !== "FunctionsHttpError") {
    return null;
  }

  const context = (error as Error & { context?: Response }).context;
  if (!context || typeof context.json !== "function") return null;

  try {
    const payload = await context.json();
    if (payload && typeof payload.error === "string") return payload.error;
  } catch {
    return null;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const allowed = await checkRateLimit("ai-extract-property");
    if (!allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { url } = propertyUrlSchema.parse(body);

    // Fetch listing HTML from Next.js — property sites block Supabase edge IPs (HTTP 429).
    const pageText = await fetchPropertyPageText(url);

    const { data, error } = await supabase.functions.invoke("extract-property", {
      body: { url, pageText },
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (error) {
      const detail = await parseFunctionErrorBody(error);
      const message = detail ?? error.message ?? "Failed to extract property data";
      const status = message.toLowerCase().includes("unauthorized") ? 401 : 500;
      return NextResponse.json({ error: message }, { status });
    }

    if (data && typeof data === "object" && "error" in data) {
      return NextResponse.json(
        { error: String((data as { error: unknown }).error) },
        { status: 500 }
      );
    }

    return NextResponse.json(data as { extracted: ExtractedProperty });
  } catch (error) {
    console.error("Extract property error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to extract property data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
