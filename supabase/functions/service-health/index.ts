import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { checkOpenAIConnection } from "../_shared/openai.ts";
import { checkResendConnection } from "../_shared/resend.ts";
import { handleOptions, jsonResponse } from "../_shared/http.ts";

function assertHealthSecret(req: Request) {
  const expected = Deno.env.get("HEALTH_CHECK_SECRET");
  if (!expected) {
    throw new Error("HEALTH_CHECK_SECRET is not configured");
  }
  const provided = req.headers.get("x-health-secret");
  if (provided !== expected) {
    throw new HealthAuthError("Unauthorized");
  }
}

class HealthAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HealthAuthError";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return handleOptions();

  if (req.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    assertHealthSecret(req);

    const [openai, resend] = await Promise.allSettled([
      checkOpenAIConnection(),
      checkResendConnection(),
    ]);

    const services = {
      openai:
        openai.status === "fulfilled"
          ? { ok: true }
          : {
              ok: false,
              error:
                openai.reason instanceof Error
                  ? openai.reason.message
                  : "OpenAI check failed",
            },
      resend:
        resend.status === "fulfilled"
          ? { ok: true, id: resend.value.id }
          : {
              ok: false,
              error:
                resend.reason instanceof Error
                  ? resend.reason.message
                  : "Resend check failed",
            },
    };

    const allOk = services.openai.ok && services.resend.ok;

    return jsonResponse(
      { ok: allOk, checkedAt: new Date().toISOString(), services },
      allOk ? 200 : 503,
    );
  } catch (error) {
    if (error instanceof HealthAuthError) {
      return jsonResponse({ error: error.message }, 401);
    }
    const message =
      error instanceof Error ? error.message : "Health check failed";
    return jsonResponse({ error: message }, 500);
  }
});
