import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkGoogleMapsConnection, checkSupabaseConnection } from "@/lib/integrations/check-connections";
import { invokePublicSupabaseFunction } from "@/lib/supabase/invoke-function";

type ServiceResult = {
  ok: boolean;
  error?: string;
  details?: Record<string, unknown>;
};

async function runCheck(name: string, fn: () => Promise<Record<string, unknown>>) {
  try {
    const details = await fn();
    return { name, ok: true, details } satisfies ServiceResult & { name: string };
  } catch (error) {
    return {
      name,
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error",
    } satisfies ServiceResult & { name: string };
  }
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const healthSecret = process.env.HEALTH_CHECK_SECRET;

  const checks = await Promise.all([
    runCheck("supabase", checkSupabaseConnection),
    runCheck("edgeFunctions", async () => {
      if (!healthSecret) {
        throw new Error("HEALTH_CHECK_SECRET missing — set locally and in Supabase secrets");
      }

      const { data, error, status } = await invokePublicSupabaseFunction<{
        ok: boolean;
        services: Record<string, { ok: boolean; error?: string; id?: string }>;
      }>("service-health", {
        headers: { "x-health-secret": healthSecret },
      });

      if (error) throw new Error(`${error} (HTTP ${status})`);
      if (!data?.ok) {
        const failed = Object.entries(data?.services ?? {})
          .filter(([, v]) => !v.ok)
          .map(([k, v]) => `${k}: ${v.error ?? "failed"}`)
          .join("; ");
        throw new Error(failed || "Edge function health check failed");
      }

      return { services: data.services };
    }),
    runCheck("googleMaps", () =>
      googleKey
        ? checkGoogleMapsConnection(googleKey)
        : Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY missing"))
    ),
  ]);

  const allOk = checks.every((c) => c.ok);

  return NextResponse.json(
    {
      ok: allOk,
      checkedAt: new Date().toISOString(),
      services: Object.fromEntries(checks.map((c) => [c.name, c])),
      note: "OpenAI and Resend run via Supabase Edge Functions (service-health).",
    },
    { status: allOk ? 200 : 503 }
  );
}
