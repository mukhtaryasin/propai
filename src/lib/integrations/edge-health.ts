import { invokePublicSupabaseFunction } from "@/lib/supabase/invoke-function";

export async function checkEdgeServiceHealth() {
  const secret = process.env.HEALTH_CHECK_SECRET;
  if (!secret) {
    throw new Error("HEALTH_CHECK_SECRET is not configured");
  }

  const { data, error, status } = await invokePublicSupabaseFunction<{
    ok: boolean;
    services: {
      openai: { ok: boolean; error?: string };
      resend: { ok: boolean; error?: string; id?: string };
    };
  }>("service-health", {
    headers: { "x-health-secret": secret },
  });

  if (error) throw new Error(`${error} (HTTP ${status})`);
  if (!data?.ok) {
    const parts = [];
    if (!data?.services.openai.ok) {
      parts.push(`OpenAI: ${data?.services.openai.error ?? "failed"}`);
    }
    if (!data?.services.resend.ok) {
      parts.push(`Resend: ${data?.services.resend.error ?? "failed"}`);
    }
    throw new Error(parts.join("; ") || "Edge service health check failed");
  }

  return data;
}

export async function checkOpenAIConnection() {
  const health = await checkEdgeServiceHealth();
  if (!health.services.openai.ok) {
    throw new Error(health.services.openai.error ?? "OpenAI check failed");
  }
  return { ok: true };
}

export async function checkResendConnection() {
  const { data, error, status } = await invokePublicSupabaseFunction<{
    data: { id: string };
  }>("send-test-email");

  if (error) throw new Error(`${error} (HTTP ${status})`);
  if (!data?.data?.id) throw new Error("Resend did not return an email id");

  return { ok: true as const, id: data.data.id };
}
