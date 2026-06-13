import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handleOptions, jsonResponse } from "../_shared/http.ts";
import { sendResendTestEmail } from "../_shared/resend.ts";

/**
 * Dev / E2E test endpoint — sends to delivered@resend.dev (safe Resend test address).
 * No JWT required; gate in Next.js route for production.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return handleOptions();

  if (req.method !== "GET" && req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const result = await sendResendTestEmail();
    return jsonResponse({ data: { id: result.id } });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to send test email";
    console.error("send-test-email error:", error);
    return jsonResponse({ error: message }, 500);
  }
});
