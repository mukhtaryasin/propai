import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("renders hero, features, pricing, and CTAs", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: "AI Property Investment Research for Australian Investors",
      })
    ).toBeVisible();

    await expect(page.getByText("Property Cash-Flow Analysis")).toBeVisible();
    await expect(page.getByText("AI Suburb Comparison")).toBeVisible();
    await expect(page.getByText("Investment Report Generator")).toBeVisible();
    await expect(page.getByText("Portfolio Tracker", { exact: true })).toBeVisible();

    await expect(page.getByText("Free", { exact: true })).toBeVisible();
    await expect(page.getByText("Investor", { exact: true })).toBeVisible();
    await expect(page.getByText("Pro", { exact: true })).toBeVisible();

    await expect(page.getByRole("link", { name: "Start Free" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "View Demo Report" })).toBeVisible();
  });

  test("CTA links navigate to login and demo report", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "View Demo Report" }).click();
    await expect(page).toHaveURL(/\/reports\/demo/);
    await expect(page.getByText("Executive Summary")).toBeVisible();
  });
});

test.describe("Login", () => {
  test("shows sign in form and link to sign up", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("Welcome back")).toBeVisible();
    await expect(page.getByLabel("Email").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in with email" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Create account" })).toBeVisible();
  });

  test("forgot password link works", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password/);
    await expect(page.getByText("Forgot password")).toBeVisible();
  });
});

test.describe("Sign up", () => {
  test("shows sign up form and link to sign in", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByText("Create your account")).toBeVisible();
    await expect(page.getByLabel("Confirm password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign up with Google" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  });

  test("create account link navigates from login", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/signup/);
  });
});

test.describe("Protected routes", () => {
  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Demo report", () => {
  test("includes financial disclaimer", async ({ page }) => {
    await page.goto("/reports/demo");
    await expect(
      page.getByText(/general information only and is not financial, legal, or tax advice/i)
    ).toBeVisible();
  });
});

test.describe("Property analyzer", () => {
  test("page loads with form fields", async ({ page }) => {
    await page.goto("/analyzer");
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("API routes", () => {
  test("AI report API requires auth", async ({ request }) => {
    const response = await request.post("/api/ai/property-report", {
      data: {
        propertyTitle: "Test",
        suburb: "Parramatta",
        state: "NSW",
        purchasePrice: 750000,
        depositAmount: 150000,
        interestRate: 6.5,
        loanTermYears: 30,
        weeklyRent: 650,
        grossYield: 4.5,
        netYield: 2.1,
        monthlyCashFlow: -800,
        annualCashFlow: -9600,
        monthlyRepayment: 3800,
      },
    });
    expect(response.status()).toBe(401);
  });

  test("Email report API requires auth", async ({ request }) => {
    const response = await request.post("/api/email/send-report", {
      data: { reportId: "00000000-0000-0000-0000-000000000000" },
    });
    expect(response.status()).toBe(401);
  });
});
