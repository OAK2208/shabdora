"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface SidebarItemProps {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  active?: boolean;
  onClick?: () => void;
  badge?: string | number;
  shortcut?: string;
  className?: string;
  disabled?: boolean;
}

export default function SidebarItem({
  label,
  icon: Icon,
  active,
  onClick,
  badge,
  shortcut,
  className,
  disabled = false,
}: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-1.75 text-[13px] font-semibold transition-colors duration-150 relative cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:bg-sidebar-accent",
        active
          ? "text-foreground font-bold"
          : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
        disabled && "opacity-40 pointer-events-none cursor-not-allowed",
        className
      )}
    >
      {/* Premium active background pill */}
      {active && (
        <motion.div
          layoutId="sidebar-active-pill"
          className="absolute inset-0 rounded-xl bg-sidebar-accent z-0 border border-border/10 shadow-[0_1px_2px_rgba(0,0,0,0.015)]"
          transition={{ type: "tween", duration: 0.15 }}
        />
      )}

      <div className="flex items-center gap-2.5 min-w-0 z-10">
        {Icon && (
          <Icon
            className={cn(
              "h-[18px] w-[18px] shrink-0 transition-colors",
              active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
            )}
          />
        )}
        <span className="truncate">{label}</span>
      </div>

      {active && (
        <span className="absolute left-0 top-[22%] bottom-[22%] w-0.75 rounded-r bg-primary z-10" />
      )}

      {(badge !== undefined || shortcut) && (
        <div className="z-10 flex items-center gap-1.5">
          {badge !== undefined && (
            <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded bg-background px-1 text-[9px] font-bold text-muted-foreground border border-border">
              {badge}
            </span>
          )}
          {shortcut && !badge && (
            <kbd className="hidden sm:inline-flex h-4.5 select-none items-center gap-0.5 rounded border border-border bg-background px-1 font-mono text-[9px] font-semibold text-muted-foreground/60">
              {shortcut}
            </kbd>
          )}
        </div>
      )}
    </button>
  );
}
