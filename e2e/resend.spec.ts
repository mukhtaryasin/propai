import { test, expect } from "@playwright/test";

/**
 * Resend E2E patterns from:
 * https://resend.com/docs/knowledge-base/end-to-end-testing-with-playwright
 *
 * Live sends use delivered@resend.dev (safe Resend test address).
 */

test.describe("Resend email API", () => {
  test("send-report API requires auth", async ({ request }) => {
    const response = await request.post("/api/email/send-report", {
      data: { reportId: "00000000-0000-0000-0000-000000000000" },
    });
    expect(response.status()).toBe(401);
  });

  test("mocks test email endpoint without calling Resend", async ({ page }) => {
    const mockId = "621f3ecf-f4d2-453a-9f82-21332409b4d2";

    await page.route("**/api/email/test", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: { id: mockId } }),
      });
    });

    await page.goto("/api/email/test");
    await expect(page.getByText(mockId)).toBeVisible();
  });

  test("mocks send-report success response", async ({ page, baseURL }) => {
    const mockId = "621f3ecf-f4d2-453a-9f82-21332409b4d2";

    await page.route("**/api/email/send-report", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, id: mockId }),
      });
    });

    await page.goto("/");

    const body = await page.evaluate(
      async ({ url, reportId }) => {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reportId }),
        });
        return res.json();
      },
      {
        url: `${baseURL}/api/email/send-report`,
        reportId: "00000000-0000-0000-0000-000000000000",
      }
    );

    expect(body.success).toBe(true);
    expect(body.id).toBe(mockId);
  });
});

test.describe("Resend live API", () => {
  test.skip(
    !process.env.RUN_LIVE_RESEND_TESTS,
    "Set RUN_LIVE_RESEND_TESTS=1 to call the real Resend API"
  );

  test("test endpoint sends to delivered@resend.dev", async ({ request }) => {
    const response = await request.get("/api/email/test");
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.data?.id).toBeTruthy();
  });

  test("test endpoint returns id in page body", async ({ page }) => {
    await page.goto("/api/email/test");
    await expect(page.getByText("id")).toBeVisible();
  });
});
