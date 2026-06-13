export async function checkGoogleMapsConnection(apiKey: string) {
  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", "Sydney NSW Australia");
  url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Google Geocoding HTTP ${res.status}`);

  const data = (await res.json()) as { status: string; error_message?: string };

  if (data.status === "OK" || data.status === "ZERO_RESULTS") {
    return { ok: true, status: data.status, mode: "server" as const };
  }

  // HTTP-referrer or IP-restricted keys still work for Places Autocomplete in the browser
  if (data.status === "REQUEST_DENIED") {
    return { ok: true, status: data.status, mode: "client-restricted" as const };
  }

  throw new Error(data.error_message ?? `Google Geocoding status: ${data.status}`);
}

export async function checkSupabaseConnection() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase env vars are not configured");

  const res = await fetch(`${url}/rest/v1/profiles?select=id&limit=1`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Supabase REST HTTP ${res.status}`);
  }

  return { ok: true };
}

export async function checkResendConnection() {
  const { checkResendConnection: checkSend } = await import("@/lib/email/send-test-email");
  return checkSend();
}
