import { createClient, SupabaseClient, User } from "npm:@supabase/supabase-js@2";

export async function getAuthenticatedClient(
  req: Request,
): Promise<{ supabase: SupabaseClient; user: User }> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    throw new AuthError("Unauthorized");
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authHeader } } },
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AuthError("Unauthorized");
  }

  return { supabase, user };
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export function isAuthError(error: unknown): error is AuthError {
  return error instanceof AuthError;
}
