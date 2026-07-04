"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  onClick?: () => void;
  active?: boolean;
  className?: string;
  disabled?: boolean;
}

export default function QuickActionCard({
  title,
  description,
  icon: Icon,
  onClick,
  active = false,
  className,
  disabled = false,
}: QuickActionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group flex flex-col items-start text-left p-4.5 rounded-xl border transition-all duration-150 ease-out cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary",
        active
          ? "border-primary bg-primary/[0.03] shadow-[0_1px_3px_rgba(47,143,131,0.05)]"
          : "border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:border-primary/70 hover:shadow-[0_3px_8px_rgba(0,0,0,0.015)] hover:-translate-y-[1px]",
        disabled && "opacity-40 pointer-events-none cursor-not-allowed hover:translate-y-0",
        className
      )}
    >
      <div
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg mb-4 transition-all duration-150",
          active
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground"
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </div>
      <h3
        className={cn(
          "text-sm font-bold mb-1 transition-colors",
          active ? "text-primary" : "text-foreground group-hover:text-primary"
        )}
      >
        {title}
      </h3>
      <p className="text-[12px] text-muted-foreground leading-normal">
        {description}
      </p>
    </button>
  );
}
