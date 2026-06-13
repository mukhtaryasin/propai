export type PasswordStrength = "weak" | "fair" | "good" | "strong";

export type PasswordChecks = {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
};

export type PasswordStrengthResult = {
  score: number;
  strength: PasswordStrength;
  checks: PasswordChecks;
  label: string;
  color: string;
};

const STRENGTH_META: Record<
  PasswordStrength,
  { label: string; color: string; minScore: number }
> = {
  weak: { label: "Weak", color: "#ef4444", minScore: 0 },
  fair: { label: "Fair", color: "#f97316", minScore: 40 },
  good: { label: "Good", color: "#eab308", minScore: 65 },
  strong: { label: "Strong", color: "#22c55e", minScore: 85 },
};

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    minLength: password.length >= 10,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

export function scorePassword(password: string): PasswordStrengthResult {
  const checks = getPasswordChecks(password);
  const passed = Object.values(checks).filter(Boolean).length;
  const lengthBonus = Math.min(password.length * 2, 20);
  const score = Math.min(100, passed * 16 + lengthBonus);

  let strength: PasswordStrength = "weak";
  if (score >= STRENGTH_META.strong.minScore) strength = "strong";
  else if (score >= STRENGTH_META.good.minScore) strength = "good";
  else if (score >= STRENGTH_META.fair.minScore) strength = "fair";

  const meta = STRENGTH_META[strength];
  return { score, strength, checks, label: meta.label, color: meta.color };
}

export function isPasswordStrongEnough(password: string): boolean {
  const { checks, score } = scorePassword(password);
  return (
    score >= STRENGTH_META.good.minScore &&
    checks.minLength &&
    checks.hasUppercase &&
    checks.hasLowercase &&
    checks.hasNumber &&
    checks.hasSpecial
  );
}
