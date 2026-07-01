"use client";

import React from "react";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/shared/ThemeToggle";
import SidebarItem from "@/components/navigation/SidebarItem";
import SidebarSection from "@/components/navigation/SidebarSection";
import { cn } from "@/lib/utils";
import {
  Plus,
  Sparkles,
  RefreshCw,
  CheckSquare,
  FileText,
  Settings,
  History
} from "lucide-react";

interface SidebarProps {
  activeItem: string;
  onSelectItem: (item: string) => void;
  isCollapsed?: boolean;
  onCreateWorkspace?: () => void;
  className?: string;
}

export default function Sidebar({
  activeItem,
  onSelectItem,
  isCollapsed = false,
  onCreateWorkspace,
  className,
}: SidebarProps) {
  // Fake recent documents list
  const recentItems = [
    { id: "recent-1", label: "Introduction Draft", shortcut: "G1" },
    { id: "recent-2", label: "Marketing Copy v2", shortcut: "G2" },
    { id: "recent-3", label: "Blog Post Summary", shortcut: "G3" },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-border text-foreground transition-all duration-200 select-none",
        isCollapsed ? "w-[72px]" : "w-64",
        className
      )}
    >
      {/* Header section with Logo */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-border">
        {isCollapsed ? (
          <div className="mx-auto">
            <Logo showText={false} />
          </div>
        ) : (
          <Logo />
        )}
      </div>

      {/* Action area: New Workspace */}
      <div className="p-3">
        <button
          onClick={onCreateWorkspace}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2 text-sm font-semibold transition-all duration-150 hover:bg-primary/95 hover:shadow-[0_2px_8px_rgba(47,143,131,0.2)] focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
            isCollapsed ? "h-10 w-10 p-0" : "px-4"
          )}
          title="New Workspace"
          aria-label="Create new workspace"
        >
          <Plus className="h-[18px] w-[18px] shrink-0" strokeWidth={2.2} />
          {!isCollapsed && <span>New Workspace</span>}
        </button>
      </div>

      {/* Main navigation options */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {/* Core Workspace Section */}
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-1">
            <SidebarItem
              label="Humanize"
              icon={Sparkles}
              active={activeItem === "humanize"}
              onClick={() => onSelectItem("humanize")}
              className="justify-center"
            />
            <SidebarItem
              label="Rewrite"
              icon={RefreshCw}
              active={activeItem === "rewrite"}
              onClick={() => onSelectItem("rewrite")}
              className="justify-center"
            />
            <SidebarItem
              label="Grammar"
              icon={CheckSquare}
              active={activeItem === "grammar"}
              onClick={() => onSelectItem("grammar")}
              className="justify-center"
            />
            <SidebarItem
              label="Summarize"
              icon={FileText}
              active={activeItem === "summarize"}
              onClick={() => onSelectItem("summarize")}
              className="justify-center"
            />
          </div>
        ) : (
          <SidebarSection title="Workspace">
            <SidebarItem
              label="Humanize"
              icon={Sparkles}
              active={activeItem === "humanize"}
              onClick={() => onSelectItem("humanize")}
              shortcut="⌘1"
            />
            <SidebarItem
              label="Rewrite"
              icon={RefreshCw}
              active={activeItem === "rewrite"}
              onClick={() => onSelectItem("rewrite")}
              shortcut="⌘2"
            />
            <SidebarItem
              label="Grammar"
              icon={CheckSquare}
              active={activeItem === "grammar"}
              onClick={() => onSelectItem("grammar")}
              shortcut="⌘3"
            />
            <SidebarItem
              label="Summarize"
              icon={FileText}
              active={activeItem === "summarize"}
              onClick={() => onSelectItem("summarize")}
              shortcut="⌘4"
            />
          </SidebarSection>
        )}

        {/* Divider line */}
        <hr className="border-border mx-2" />

        {/* Recent Items Section */}
        {!isCollapsed ? (
          <SidebarSection title="Recent">
            {recentItems.map((item) => (
              <SidebarItem
                key={item.id}
                label={item.label}
                icon={History}
                active={activeItem === item.id}
                onClick={() => onSelectItem(item.id)}
              />
            ))}
          </SidebarSection>
        ) : (
          <div className="flex flex-col items-center gap-1">
            {recentItems.map((item) => (
              <SidebarItem
                key={item.id}
                label={item.label}
                icon={History}
                active={activeItem === item.id}
                onClick={() => onSelectItem(item.id)}
                className="justify-center"
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer controls: settings, theme toggle, and profile */}
      <div className="p-3 border-t border-border bg-sidebar/50 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          {!isCollapsed && (
            <button
              onClick={() => onSelectItem("settings")}
              className={cn(
                "flex items-center gap-2 rounded-xl px-2.5 py-1.75 text-[13px] font-semibold text-muted-foreground hover:bg-sidebar-accent/80 hover:text-foreground transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer",
                activeItem === "settings" && "text-foreground font-bold bg-sidebar-accent/50"
              )}
              aria-label="Workspace Settings"
            >
              <Settings className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
              <span>Settings</span>
            </button>
          )}

          {isCollapsed && (
            <button
              onClick={() => onSelectItem("settings")}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-sidebar-accent/80 hover:text-foreground transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer mx-auto",
                activeItem === "settings" && "bg-sidebar-accent text-foreground"
              )}
              title="Settings"
              aria-label="Workspace Settings"
            >
              <Settings className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
            </button>
          )}

          <ThemeToggle />
        </div>

        {/* User profile capsule */}
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-card-foreground shadow-[0_1px_3px_rgba(0,0,0,0.015)] transition-all duration-150 hover:shadow-sm select-none",
            isCollapsed ? "justify-center p-2" : ""
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/5">
            JD
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1 leading-none py-0.5">
              <p className="text-[12px] font-bold text-foreground truncate mb-0.5">
                John Doe
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                john@shabdora.com
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
