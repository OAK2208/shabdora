"use client";

import React, { useState } from "react";
import { Menu, Search, Bell, PanelLeftOpen, PanelLeftClose, Pencil } from "lucide-react";
import { useWorkspace } from "@/features/workspace/workspace-hooks";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/auth-hooks";
import { getAvatarInitials } from "@/features/auth/auth-utils";

interface HeaderProps {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenSearch?: () => void;
  className?: string;
}

export default function Header({
  isSidebarCollapsed,
  onToggleSidebar,
  onOpenSearch,
  className,
}: HeaderProps) {
  const { user } = useAuth();
  const { activeTitle, activeView, currentWorkspaceId, renameWorkspace } = useWorkspace();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [headerTitle, setHeaderTitle] = useState("");

  const userInitials = user ? getAvatarInitials(user.fullName) : "U";

  const title = activeView === "settings" ? "Settings" : activeTitle;

  const handleStartEdit = () => {
    if (currentWorkspaceId && activeView !== "settings") {
      setHeaderTitle(title);
      setIsEditingTitle(true);
    }
  };

  const handleSaveTitle = () => {
    if (currentWorkspaceId && headerTitle.trim() && headerTitle.trim() !== activeTitle) {
      renameWorkspace(currentWorkspaceId, headerTitle.trim());
    }
    setIsEditingTitle(false);
  };

  return (
    <header
      className={cn(
        "flex h-14 items-center justify-between border-b border-border bg-card px-4 text-foreground select-none shrink-0",
        className
      )}
    >
      {/* Left items: Toggle & Title */}
      <div className="flex items-center gap-3">
        {/* Mobile toggle */}
        <button
          onClick={onToggleSidebar}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground md:hidden cursor-pointer transition-colors duration-150"
          aria-label="Toggle mobile navigation menu"
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>

        {/* Desktop collapsible toggle (sidebar status indicator) */}
        <button
          onClick={onToggleSidebar}
          className="hidden md:flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/45"
          aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={2} />
          ) : (
            <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={2} />
          )}
        </button>

        {isEditingTitle && currentWorkspaceId && activeView !== "settings" ? (
          <input
            type="text"
            value={headerTitle}
            onChange={(e) => setHeaderTitle(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveTitle();
              if (e.key === "Escape") {
                setHeaderTitle(title);
                setIsEditingTitle(false);
              }
            }}
            className="text-[15px] font-bold tracking-tight text-foreground bg-background border border-primary/50 rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-primary/45 max-w-[200px] sm:max-w-xs md:max-w-md"
            autoFocus
          />
        ) : (
          <div className="flex items-center gap-1.5 group">
            <h1 
              onDoubleClick={handleStartEdit}
              className="text-[15px] font-bold tracking-tight text-foreground/90 truncate max-w-[200px] sm:max-w-xs md:max-w-md select-text"
            >
              {title}
            </h1>
            {currentWorkspaceId && activeView !== "settings" && (
              <button
                onClick={handleStartEdit}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-sidebar-accent/80 rounded text-muted-foreground hover:text-foreground transition-all duration-150 cursor-pointer"
                title="Rename Workspace"
                aria-label="Rename workspace"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right items: Search, Notifications, Avatar */}
      <div className="flex items-center gap-2">
        {/* Mock Search Trigger */}
        <button
          onClick={onOpenSearch}
          className="flex h-9 items-center gap-2 rounded-xl border border-border bg-background px-3 text-xs text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/45 w-32 sm:w-48 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.015)]"
          aria-label="Search items"
        >
          <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
          <span className="flex-1 text-left truncate text-[11px] font-medium">Search...</span>
          <kbd className="hidden sm:inline-flex select-none items-center gap-0.5 rounded border border-border bg-card px-1 font-mono text-[9px] font-semibold text-muted-foreground/80">
            ⌘K
          </kbd>
        </button>

        {/* Notifications button */}
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/45 cursor-pointer"
          aria-label="View notifications"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={2} />
          <span className="absolute top-[8px] right-[8px] h-2 w-2 rounded-full bg-primary border-2 border-card" />
        </button>

        {/* User profile avatar thumbnail */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs select-none border border-primary/5">
          {userInitials}
        </div>
      </div>
    </header>
  );
}
