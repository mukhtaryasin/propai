import { describe, expect, it } from "vitest";
import {
  getPasswordChecks,
  isPasswordStrongEnough,
  scorePassword,
} from "@/lib/auth/password-strength";

describe("password-strength", () => {
  it("scores weak passwords low", () => {
    const result = scorePassword("abc");
    expect(result.strength).toBe("weak");
    expect(result.score).toBeLessThan(40);
  });

  it("requires all checks for strong enough password", () => {
    expect(isPasswordStrongEnough("Short1!")).toBe(false);
    expect(isPasswordStrongEnough("ValidPass1!")).toBe(true);
  });

  it("tracks individual password checks", () => {
    const checks = getPasswordChecks("Abcdefgh1!");
    expect(checks.minLength).toBe(true);
    expect(checks.hasUppercase).toBe(true);
    expect(checks.hasLowercase).toBe(true);
    expect(checks.hasNumber).toBe(true);
    expect(checks.hasSpecial).toBe(true);
  });

  it("returns good or strong for complex passwords", () => {
    const result = scorePassword("MySecure#Pass99");
    expect(["good", "strong"]).toContain(result.strength);
  });
});
