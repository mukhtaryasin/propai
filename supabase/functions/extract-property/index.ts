import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { getAuthenticatedClient, isAuthError } from "../_shared/auth.ts";
import { extractPropertyFromUrl } from "../_shared/openai.ts";
import { handleOptions, jsonResponse } from "../_shared/http.ts";
import { requirePageText, requireUrl } from "../_shared/validate.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return handleOptions();

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    await getAuthenticatedClient(req);

    const body = await req.json();
    const url = requireUrl(body?.url, "url");
    const pageText = requirePageText(body?.pageText, "pageText");

    const extracted = await extractPropertyFromUrl(url, pageText);

    return jsonResponse({ extracted });
  } catch (error) {
    if (isAuthError(error)) {
      return jsonResponse({ error: error.message }, 401);
    }

    const message =
      error instanceof Error ? error.message : "Failed to extract property data";
    console.error("extract-property error:", error);
    return jsonResponse({ error: message }, 500);
  }
});
