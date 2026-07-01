import React from "react";
import { cn } from "@/lib/utils";

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  onClick?: () => void;
  className?: string;
}

export default function QuickActionCard({
  title,
  description,
  icon: Icon,
  onClick,
  className,
}: QuickActionCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex flex-col items-start text-left p-4.5 rounded-xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.01)] transition-all duration-150 ease-out cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary",
        "hover:border-primary/70 hover:shadow-[0_3px_8px_rgba(0,0,0,0.015)] hover:-translate-y-[1px]",
        className
      )}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground mb-4 transition-all duration-150 group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </div>
      <h3 className="text-sm font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-[12px] text-muted-foreground leading-normal">
        {description}
      </p>
    </button>
  );
}
