"use client";

import { motion } from "framer-motion";
import { scorePassword, type PasswordChecks } from "@/lib/auth/password-strength";
import { cn } from "@/lib/utils";

type PasswordStrengthMeterProps = {
  password: string;
  showChecks?: boolean;
};

const CHECK_LABELS: Record<keyof PasswordChecks, string> = {
  minLength: "At least 10 characters",
  hasUppercase: "Uppercase letter",
  hasLowercase: "Lowercase letter",
  hasNumber: "Number",
  hasSpecial: "Special character",
};

export function PasswordStrengthMeter({
  password,
  showChecks = true,
}: PasswordStrengthMeterProps) {
  if (!password) return null;

  const { score, strength, checks, label, color } = scorePassword(password);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-base">
        <span className="text-muted-foreground">Password strength</span>
        <motion.span
          key={strength}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-medium"
          style={{ color }}
        >
          {label}
        </motion.span>
      </div>
      <div className="h-2 w-full overflow-hidden bg-muted">
        <motion.div
          className="h-full"
          initial={false}
          animate={{
            width: `${score}%`,
            backgroundColor: color,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      </div>
      {showChecks && (
        <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {(Object.keys(checks) as (keyof PasswordChecks)[]).map((key) => {
            const passed = checks[key];
            return (
              <motion.li
                key={key}
                animate={{ color: passed ? "#22c55e" : "var(--muted-foreground)" }}
                className={cn("text-base", passed ? "text-green-600" : "text-muted-foreground")}
              >
                {passed ? "✓" : "○"} {CHECK_LABELS[key]}
              </motion.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
