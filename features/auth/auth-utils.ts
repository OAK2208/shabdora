import { z } from "zod";
import { PasswordStrengthResult, PasswordStrengthScore } from "./auth-types";

// Validation schemas
export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  fullName: z.string()
    .min(1, "Full name is required")
    .max(100, "Full name must be less than 100 characters")
    .regex(/^[a-zA-Z\s]*$/, "Full name can only contain letters and spaces"),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
});

export const updatePasswordSchema = z.object({
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

// Helper functions
export function calculatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      score: 0,
      label: "Weak",
      colorClass: "bg-destructive",
      bgClass: "bg-destructive/10",
    };
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const scoreTyped = Math.min(4, Math.max(1, score)) as PasswordStrengthScore;

  switch (scoreTyped) {
    case 1:
      return { score: 1, label: "Weak", colorClass: "bg-destructive", bgClass: "bg-destructive/10" };
    case 2:
      return { score: 2, label: "Fair", colorClass: "bg-amber-500", bgClass: "bg-amber-500/10" };
    case 3:
      return { score: 3, label: "Good", colorClass: "bg-emerald-500", bgClass: "bg-emerald-500/10" };
    case 4:
    default:
      return { score: 4, label: "Strong", colorClass: "bg-primary", bgClass: "bg-primary/10" };
  }
}

export function getAvatarInitials(fullName: string): string {
  if (!fullName) return "U";
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, Math.min(2, parts[0].length)).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
