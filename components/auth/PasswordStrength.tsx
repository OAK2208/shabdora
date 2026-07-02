"use client";

import React from "react";
import { calculatePasswordStrength } from "@/features/auth/auth-utils";

interface PasswordStrengthProps {
  password?: string;
}

export default function PasswordStrength({ password = "" }: PasswordStrengthProps) {
  if (!password) return null;

  const { score, label, colorClass } = calculatePasswordStrength(password);

  const getWidthClass = (s: number) => {
    switch (s) {
      case 1:
        return "w-1/4";
      case 2:
        return "w-2/4";
      case 3:
        return "w-3/4";
      case 4:
        return "w-full";
      default:
        return "w-0";
    }
  };

  const getLabelColorClass = (s: number) => {
    switch (s) {
      case 1:
        return "text-destructive";
      case 2:
        return "text-amber-500";
      case 3:
        return "text-emerald-500";
      case 4:
        return "text-primary";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className="mt-2 space-y-1.5 select-none">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="text-muted-foreground">Password strength</span>
        <span className={getLabelColorClass(score)}>
          {label}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-border overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${colorClass} ${getWidthClass(
            score
          )}`}
        />
      </div>
    </div>
  );
}
