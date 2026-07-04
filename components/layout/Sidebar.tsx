"use client";

import React, { useState } from "react";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/shared/ThemeToggle";
import SidebarItem from "@/components/navigation/SidebarItem";
import SidebarSection from "@/components/navigation/SidebarSection";
import { useWorkspace } from "@/features/workspace/workspace-hooks";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/auth-hooks";
import { getAvatarInitials } from "@/features/auth/auth-utils";
import { useRouter } from "next/navigation";
import {
  Plus,
  Sparkles,
  RefreshCw,
  CheckSquare,
  FileText,
  Settings,
  History,
  LogOut,
  Pencil,
  Trash2
} from "lucide-react";

interface SidebarProps {
  isCollapsed?: boolean;
  className?: string;
}

export default function Sidebar({
  isCollapsed = false,
  className,
}: SidebarProps) {
  const {
    currentTool,
    currentWorkspaceId,
    recentDocuments,
    activeView,
    loading,
    setTool,
    selectDocument,
    createWorkspace,
    renameWorkspace,
    deleteWorkspace,
    setActiveView,
    isProcessing,
  } = useWorkspace();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>("");

  const handleSaveRename = (id: string) => {
    if (editTitle.trim() && editTitle.trim() !== recentDocuments.find(d => d.id === id)?.title) {
      renameWorkspace(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleDeleteClick = (id: string) => {
    const doc = recentDocuments.find(d => d.id === id);
    if (doc && confirm(`Are you sure you want to delete the workspace "${doc.title}"?`)) {
      deleteWorkspace(id);
    }
  };

  const { user, logout } = useAuth();
  const router = useRouter();

  const userInitials = user ? getAvatarInitials(user.fullName) : "U";
  const userEmail = user?.email || "user@shabdora.com";
  const userFullName = user?.fullName || "User";

  const handleLogout = async () => {
    if (confirm("Are you sure you want to log out?")) {
      await logout();
      router.push("/login");
    }
  };

  const activeItem = activeView === "settings"
    ? "settings"
    : (currentWorkspaceId !== null ? currentWorkspaceId : currentTool);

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
          onClick={() => createWorkspace()}
          disabled={isProcessing}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2 text-sm font-semibold transition-all duration-150 hover:bg-primary/95 hover:shadow-[0_2px_8px_rgba(47,143,131,0.2)] focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
            isCollapsed ? "h-10 w-10 p-0" : "px-4",
            isProcessing && "opacity-40 pointer-events-none cursor-not-allowed"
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
              onClick={() => setTool("humanize")}
              className="justify-center"
              disabled={isProcessing}
            />
            <SidebarItem
              label="Rewrite"
              icon={RefreshCw}
              active={activeItem === "rewrite"}
              onClick={() => setTool("rewrite")}
              className="justify-center"
              disabled={isProcessing}
            />
            <SidebarItem
              label="Grammar"
              icon={CheckSquare}
              active={activeItem === "grammar"}
              onClick={() => setTool("grammar")}
              className="justify-center"
              disabled={isProcessing}
            />
            <SidebarItem
              label="Summarize"
              icon={FileText}
              active={activeItem === "summarize"}
              onClick={() => setTool("summarize")}
              className="justify-center"
              disabled={isProcessing}
            />
          </div>
        ) : (
          <SidebarSection title="Workspace">
            <SidebarItem
              label="Humanize"
              icon={Sparkles}
              active={activeItem === "humanize"}
              onClick={() => setTool("humanize")}
              shortcut="⌘1"
              disabled={isProcessing}
            />
            <SidebarItem
              label="Rewrite"
              icon={RefreshCw}
              active={activeItem === "rewrite"}
              onClick={() => setTool("rewrite")}
              shortcut="⌘2"
              disabled={isProcessing}
            />
            <SidebarItem
              label="Grammar"
              icon={CheckSquare}
              active={activeItem === "grammar"}
              onClick={() => setTool("grammar")}
              shortcut="⌘3"
              disabled={isProcessing}
            />
            <SidebarItem
              label="Summarize"
              icon={FileText}
              active={activeItem === "summarize"}
              onClick={() => setTool("summarize")}
              shortcut="⌘4"
              disabled={isProcessing}
            />
          </SidebarSection>
        )}

        {/* Divider line */}
        <hr className="border-border mx-2" />

        {/* Recent Items Section */}
        {!isCollapsed ? (
          <SidebarSection title="Recent">
            {loading ? (
              <div className="px-3 space-y-2 py-1.5 animate-pulse">
                <div className="h-7 bg-sidebar-accent/50 rounded-xl w-[90%]" />
                <div className="h-7 bg-sidebar-accent/50 rounded-xl w-[80%]" />
                <div className="h-7 bg-sidebar-accent/50 rounded-xl w-[85%]" />
              </div>
            ) : recentDocuments.length === 0 ? (
              <div className="px-4 py-2 text-xs text-muted-foreground/60 select-none italic">
                No workspaces yet.
              </div>
            ) : (
              recentDocuments.map((item) => (
                <div key={item.id} className="group relative w-full">
                  {editingId === item.id ? (
                    <div className="px-2.5 py-1 z-10 w-full">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => handleSaveRename(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveRename(item.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="w-full bg-background border border-primary/50 text-xs rounded px-2 py-1 text-foreground focus:outline-none focus:ring-1 focus:ring-primary/45"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <>
                      <SidebarItem
                        label={item.title}
                        icon={History}
                        active={activeItem === item.id}
                        onClick={() => selectDocument(item.id)}
                        className="pr-12"
                        disabled={isProcessing}
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-1.5 z-20">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(item.id);
                            setEditTitle(item.title);
                          }}
                          className="p-1 hover:bg-sidebar-accent/80 rounded text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
                          title="Rename Workspace"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(item.id);
                          }}
                          className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive cursor-pointer transition-colors duration-150"
                          title="Delete Workspace"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </SidebarSection>
        ) : (
          <div className="flex flex-col items-center gap-1">
            {loading ? (
              <div className="space-y-2 py-1.5 animate-pulse w-full flex flex-col items-center">
                <div className="h-7 bg-sidebar-accent/50 rounded-xl w-8" />
                <div className="h-7 bg-sidebar-accent/50 rounded-xl w-8" />
                <div className="h-7 bg-sidebar-accent/50 rounded-xl w-8" />
              </div>
            ) : (
              recentDocuments.map((item) => (
                <SidebarItem
                  key={item.id}
                  label={item.title}
                  icon={History}
                  active={activeItem === item.id}
                  onClick={() => selectDocument(item.id)}
                  className="justify-center"
                  disabled={isProcessing}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer controls: settings, theme toggle, and profile */}
      <div className="p-3 border-t border-border bg-sidebar/50 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          {!isCollapsed && (
            <button
              onClick={() => setActiveView("settings")}
              disabled={isProcessing}
              className={cn(
                "flex items-center gap-2 rounded-xl px-2.5 py-1.75 text-[13px] font-semibold text-muted-foreground hover:bg-sidebar-accent/80 hover:text-foreground transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer",
                activeItem === "settings" && "text-foreground font-bold bg-sidebar-accent/50",
                isProcessing && "opacity-40 pointer-events-none cursor-not-allowed"
              )}
              aria-label="Workspace Settings"
            >
              <Settings className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
              <span>Settings</span>
            </button>
          )}

          {isCollapsed && (
            <button
              onClick={() => setActiveView("settings")}
              disabled={isProcessing}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-sidebar-accent/80 hover:text-foreground transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer mx-auto",
                activeItem === "settings" && "bg-sidebar-accent text-foreground",
                isProcessing && "opacity-40 pointer-events-none cursor-not-allowed"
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
          onClick={isCollapsed ? handleLogout : undefined}
          title={isCollapsed ? "Log Out" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-card-foreground shadow-[0_1px_3px_rgba(0,0,0,0.015)] transition-all duration-150 hover:shadow-sm select-none",
            isCollapsed ? "justify-center p-2 cursor-pointer hover:bg-destructive/5 hover:border-destructive/30 text-destructive" : ""
          )}
        >
          <div className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold text-xs border border-primary/5",
            isCollapsed ? "bg-destructive/10 text-destructive animate-pulse" : "bg-primary/10 text-primary"
          )}>
            {userInitials}
          </div>
          {!isCollapsed && (
            <>
              <div className="min-w-0 flex-1 leading-none py-0.5">
                <p className="text-[12px] font-bold text-foreground truncate mb-0.5">
                  {userFullName}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {userEmail}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1 rounded-lg text-muted-foreground hover:text-destructive hover:bg-secondary transition-colors cursor-pointer focus:outline-none"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
