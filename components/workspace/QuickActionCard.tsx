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
        "group flex flex-col items-start text-left py-3.5 px-4 rounded-xl border transition-all duration-150 ease-out cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2F8F83] focus-visible:border-[#2F8F83]",
        active
          ? "border-[#2F8F83] bg-[#2F8F83]/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
          : "border-[#2A2A2A] bg-[#171717] shadow-sm hover:border-[#2F8F83]/70 hover:bg-[#2A2A2A]/40 hover:shadow-[0_2px_6px_rgba(0,0,0,0.05)]",
        disabled && "opacity-40 pointer-events-none cursor-not-allowed",
        className
      )}
    >
      <div
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg mb-3 transition-all duration-150",
          active
            ? "bg-[#2F8F83] text-white"
            : "bg-[#0F1115] text-[#9CA3AF] group-hover:bg-[#2F8F83] group-hover:text-white"
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </div>
      <h3
        className={cn(
          "text-sm font-semibold mb-1 transition-colors",
          active ? "text-[#2F8F83]" : "text-[#F3F4F6] group-hover:text-[#2F8F83]"
        )}
      >
        {title}
      </h3>
      <p className="text-xs text-[#9CA3AF] font-normal leading-normal">
        {description}
      </p>
    </button>
  );
}
