"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { AnimatePresence, motion } from "framer-motion";
import { X, Search, Sparkles, RefreshCw, CheckSquare, FileText, Settings, History } from "lucide-react";
import { useWorkspace } from "@/features/workspace/workspace-hooks";
import { ToolType } from "@/features/workspace/workspace-types";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const {
    currentTool,
    currentWorkspaceId,
    activeView,
    toasts,
    removeToast,
    setTool,
    selectDocument,
    setActiveView,
  } = useWorkspace();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const activeItem = activeView === "settings"
    ? "settings"
    : (currentWorkspaceId !== null ? currentWorkspaceId : currentTool);

  // Control collapsing state depending on initial window width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsMobileOpen(false);
      } else if (window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Listen for Cmd+K or Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 768) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };

  const handleSearchItemClick = (target: string) => {
    if (target === "settings") {
      setActiveView("settings");
    } else if (["humanize", "rewrite", "grammar", "summarize"].includes(target)) {
      setTool(target as ToolType);
    } else {
      selectDocument(target);
    }
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  // Commands mock database for CMD+K
  const allCommands = [
    { label: "Humanize Text", desc: "Make AI text sound human", icon: Sparkles, target: "humanize" },
    { label: "Rewrite Content", desc: "Change tone or rephrase sentences", icon: RefreshCw, target: "rewrite" },
    { label: "Grammar Check", desc: "Fix spelling and style mistakes", icon: CheckSquare, target: "grammar" },
    { label: "Summarize Document", desc: "Condense long text into bullet points", icon: FileText, target: "summarize" },
    { label: "Document: Introduction Draft", desc: "Recent document", icon: History, target: "recent-1" },
    { label: "Document: Marketing Copy v2", desc: "Recent document", icon: History, target: "recent-2" },
    { label: "Document: Blog Post Summary", desc: "Recent document", icon: History, target: "recent-3" },
    { label: "Settings", desc: "Manage theme and account details", icon: Settings, target: "settings" },
  ];

  const filteredCommands = allCommands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background font-sans text-foreground">
      {/* 1. Desktop / Tablet Sidebar (Fixed or Collapsible) */}
      <Sidebar
        isCollapsed={isCollapsed}
        className="hidden md:flex shrink-0"
      />

      {/* 2. Mobile Sidebar Drawer Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#1A1A1A]/30 dark:bg-black/60 md:hidden"
            />
            {/* Drawer container */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", ease: "easeOut", duration: 0.18 }}
              className="fixed inset-y-0 left-0 z-50 w-64 md:hidden flex"
            >
              <Sidebar
                isCollapsed={false}
                className="w-full"
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 3. Main Workspace Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header
          isSidebarCollapsed={isCollapsed}
          onToggleSidebar={handleToggleSidebar}
          onOpenSearch={() => setIsSearchOpen(true)}
          className="shrink-0"
        />

        {/* Content canvas */}
        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="mx-auto max-w-4xl h-full flex flex-col"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* 4. CMD+K Search Modal dialog */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
            {/* Modal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsSearchOpen(false)}
              className="fixed inset-0 bg-[#1A1A1A]/35 dark:bg-black/65"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="relative w-full max-w-lg rounded-xl border border-border bg-card p-0 shadow-lg"
            >
              {/* Input block */}
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Search className="h-4.5 w-4.5 text-muted-foreground shrink-0" strokeWidth={2} />
                <input
                  type="text"
                  placeholder="Type a command or search workspace..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  autoFocus
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="rounded p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground cursor-pointer"
                  aria-label="Close search"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Commands List */}
              <div className="max-h-[300px] overflow-y-auto p-2">
                {filteredCommands.length > 0 ? (
                  <div className="space-y-0.5">
                    {filteredCommands.map((cmd) => {
                      const Icon = cmd.icon;
                      return (
                        <button
                          key={cmd.label}
                          onClick={() => handleSearchItemClick(cmd.target)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-sidebar-accent cursor-pointer transition-colors"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground text-xs">{cmd.label}</p>
                            <p className="text-[11px] text-muted-foreground truncate">{cmd.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    No results found for &quot;{searchQuery}&quot;
                  </div>
                )}
              </div>

              {/* Modal footer shortcut instructions */}
              <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-muted-foreground select-none">
                <span>Select an option to navigate</span>
                <kbd className="rounded border border-border bg-muted px-1.5 font-mono text-[9px]">ESC to close</kbd>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Toast Notification Portal/Container */}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none select-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "flex items-center justify-between gap-3 pointer-events-auto rounded-xl border bg-card p-3 shadow-lg select-text",
                toast.type === "error"
                  ? "border-destructive/20 text-destructive bg-destructive/5"
                  : toast.type === "success"
                  ? "border-primary/20 text-primary bg-primary/5"
                  : "border-border text-foreground bg-card"
              )}
            >
              <span className="text-xs font-semibold leading-normal">{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="rounded p-0.5 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground cursor-pointer transition-colors duration-150 shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
