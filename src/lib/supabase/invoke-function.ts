import { createClient } from "@/lib/supabase/server";

export type InvokeResult<T> =
  | { data: T; error: null; status: number }
  | { data: null; error: string; status: number };

function parseFunctionError(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === "FunctionsHttpError" && "context" in error) {
      return error.message;
    }
    return error.message;
  }
  return "Edge function request failed";
}

async function readFunctionErrorBody(error: unknown): Promise<string | null> {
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

function statusFromErrorMessage(message: string): number {
  const lower = message.toLowerCase();
  if (lower.includes("unauthorized") || lower.includes("401")) return 401;
  if (lower.includes("not found") || lower.includes("404")) return 404;
  if (lower.includes("rate limit") || lower.includes("429")) return 429;
  return 500;
}

export async function invokeSupabaseFunction<T>(
  name: string,
  body?: unknown,
): Promise<InvokeResult<T>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "Unauthorized", status: 401 };
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { data: null, error: "Unauthorized", status: 401 };
  }

  const { data, error } = await supabase.functions.invoke(name, {
    body,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) {
    const detail = await readFunctionErrorBody(error);
    const message = detail ?? parseFunctionError(error);
    return { data: null, error: message, status: statusFromErrorMessage(message) };
  }

  if (data && typeof data === "object" && "error" in data) {
    const message = String((data as { error: unknown }).error);
    return { data: null, error: message, status: statusFromErrorMessage(message) };
  }

  return { data: data as T, error: null, status: 200 };
}

export async function invokePublicSupabaseFunction<T>(
  name: string,
  options?: { method?: "GET" | "POST"; body?: unknown; headers?: Record<string, string> },
): Promise<InvokeResult<T>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { data: null, error: "Supabase env vars are not configured", status: 500 };
  }

  const res = await fetch(`${url}/functions/v1/${name}`, {
    method: options?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      typeof payload?.error === "string"
        ? payload.error
        : `Edge function HTTP ${res.status}`;
    return { data: null, error: message, status: res.status };
  }

  if (payload && typeof payload === "object" && "error" in payload) {
    const message = String(payload.error);
    return { data: null, error: message, status: statusFromErrorMessage(message) };
  }

  return { data: payload as T, error: null, status: res.status };
}
