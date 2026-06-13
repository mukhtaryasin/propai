import { describe, expect, it, vi, beforeEach } from "vitest";
import { createClient } from "@/lib/supabase/server";
import { invokeSupabaseFunction } from "@/lib/supabase/invoke-function";

const invokeMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

function mockSupabaseClient(
  overrides: Partial<Awaited<ReturnType<typeof createClient>>> & {
    auth?: Partial<Awaited<ReturnType<typeof createClient>>["auth"]>;
  } = {},
) {
  vi.mocked(createClient).mockResolvedValueOnce({
    auth: {
      getUser: vi.fn(async () => ({ data: { user: { id: "user-1" } } })),
      getSession: vi.fn(async () => ({
        data: { session: { access_token: "test-token" } },
      })),
      ...overrides.auth,
    },
    functions: {
      invoke: invokeMock,
    },
    ...overrides,
  } as Awaited<ReturnType<typeof createClient>>);
}

describe("invokeSupabaseFunction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns unauthorized when user is missing", async () => {
    mockSupabaseClient({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: null } })),
        getSession: vi.fn(async () => ({ data: { session: null } })),
      },
    });

    const result = await invokeSupabaseFunction("extract-property", {
      url: "https://example.com",
    });

    expect(result.error).toBe("Unauthorized");
    expect(result.status).toBe(401);
    expect(invokeMock).not.toHaveBeenCalled();
  });

  it("returns unauthorized when session is missing", async () => {
    mockSupabaseClient({
      auth: {
        getUser: vi.fn(async () => ({ data: { user: { id: "user-1" } } })),
        getSession: vi.fn(async () => ({ data: { session: null } })),
      },
    });

    const result = await invokeSupabaseFunction("extract-property", {
      url: "https://example.com",
    });

    expect(result.error).toBe("Unauthorized");
    expect(result.status).toBe(401);
    expect(invokeMock).not.toHaveBeenCalled();
  });

  it("returns edge function data on success", async () => {
    invokeMock.mockResolvedValueOnce({
      data: {
        extracted: { title: "Test", suburb: "Sydney", state: "NSW", confidence: "high" },
      },
      error: null,
    });
    mockSupabaseClient();

    const result = await invokeSupabaseFunction("extract-property", {
      url: "https://example.com/listing",
    });

    expect(result.error).toBeNull();
    expect(result.data).toMatchObject({ extracted: { title: "Test" } });
  });
});
