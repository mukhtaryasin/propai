import { describe, expect, it } from "vitest";
import {
  signInSchema,
  signUpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

describe("auth schemas", () => {
  it("validates sign in with email and password", () => {
    const result = signInSchema.safeParse({
      email: "user@example.com",
      password: "any",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email on sign up", () => {
    const result = signUpSchema.safeParse({
      email: "not-an-email",
      password: "ValidPass1!",
      confirmPassword: "ValidPass1!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects weak passwords on sign up", () => {
    const result = signUpSchema.safeParse({
      email: "user@example.com",
      password: "weak",
      confirmPassword: "weak",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched confirm password", () => {
    const result = signUpSchema.safeParse({
      email: "user@example.com",
      password: "ValidPass1!",
      confirmPassword: "OtherPass1!",
    });
    expect(result.success).toBe(false);
  });

  it("validates forgot password email", () => {
    const result = forgotPasswordSchema.safeParse({
      email: "user@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("validates reset password with strong password", () => {
    const result = resetPasswordSchema.safeParse({
      password: "ValidPass1!",
      confirmPassword: "ValidPass1!",
    });
    expect(result.success).toBe(true);
  });
});
