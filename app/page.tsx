"use client";

import React, { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import EditorPlaceholder from "@/components/workspace/EditorPlaceholder";
import QuickActions from "@/components/workspace/QuickActions";
import { Sparkles, Sliders, Shield, User, Laptop, Check } from "lucide-react";
import { useTheme } from "next-themes";

export default function Home() {
  const [activeItem, setActiveItem] = useState("humanize");
  const [editorKey, setEditorKey] = useState(0); // Force re-render of Editor when loading new docs
  const { setTheme, resolvedTheme } = useTheme();

  // Settings states
  const [defaultTone, setDefaultTone] = useState("professional");
  const [autoPolish, setAutoPolish] = useState(true);
  const [saveSettingsSuccess, setSaveSettingsSuccess] = useState(false);

  // We can track default text for recent documents
  const getRecentDocContent = (id: string) => {
    switch (id) {
      case "recent-1":
        return "Artificial intelligence has experienced monumental growth over the past decade. It is utilized in various domains such as healthcare, logistics, and finance. However, there are questions regarding the authenticity of AI-generated content.";
      case "recent-2":
        return "We are thrilled to launch Shabdora, the ultimate workspace for modern writers. Our tool makes rewriting simple, grammar checks instant, and humanization elegant. Try it today and feel the difference.";
      case "recent-3":
        return "This article summarizes the key points of the annual productivity report. It highlights how remote teams utilize collaborative spaces to optimize workflows and reduce communication lag by up to forty percent.";
      default:
        return "";
    }
  };

  const handleSelectItem = (item: string) => {
    setActiveItem(item);
    setEditorKey((prev) => prev + 1);
  };

  const handleCreateWorkspace = () => {
    setActiveItem("humanize");
    setEditorKey((prev) => prev + 1);
    // Visual trigger to clear editor is automatic since editorKey increments and text clears
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSettingsSuccess(true);
    setTimeout(() => setSaveSettingsSuccess(false), 2000);
  };

  // Convert sidebar selection to valid editor action
  const getEditorAction = () => {
    if (["humanize", "rewrite", "grammar", "summarize"].includes(activeItem)) {
      return activeItem;
    }
    return "humanize"; // Default action for recent docs or other paths
  };

  return (
    <AppLayout
      activeItem={activeItem}
      onSelectItem={handleSelectItem}
      title={
        activeItem === "settings"
          ? "Workspace Settings"
          : activeItem.startsWith("recent-")
          ? "Recent Document"
          : activeItem.charAt(0).toUpperCase() + activeItem.slice(1)
      }
      onCreateWorkspace={handleCreateWorkspace}
    >
      {activeItem === "settings" ? (
        /* Settings panel view */
        <div className="flex-1 space-y-8 select-none">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Settings
            </h2>
            <p className="text-sm text-muted-foreground">
              Configure your Shabdora workspace preference and preferences.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Left Column: Cards */}
            <div className="md:col-span-2 space-y-6">
              <form onSubmit={handleSaveSettings} className="rounded-xl border border-border bg-card p-6 space-y-6 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                <h3 className="text-sm font-semibold text-foreground border-b border-border pb-3 flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-primary" />
                  <span>Preferences</span>
                </h3>

                {/* Default target tone */}
                <div className="space-y-2">
                  <label htmlFor="tone-select" className="text-xs font-semibold text-foreground">Default Tone</label>
                  <select
                    id="tone-select"
                    value={defaultTone}
                    onChange={(e) => setDefaultTone(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/45 focus:border-primary cursor-pointer transition-all duration-150 shadow-[0_1px_2px_rgba(0,0,0,0.015)]"
                  >
                    <option value="professional">Professional & Direct</option>
                    <option value="casual">Casual & Conversational</option>
                    <option value="academic">Academic & Analytical</option>
                    <option value="creative">Creative & Expressive</option>
                  </select>
                </div>

                {/* Auto Polish */}
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <div className="space-y-0.5">
                    <label htmlFor="auto-polish-toggle" className="text-xs font-semibold text-foreground cursor-pointer">Auto-polish drafts</label>
                    <p className="text-[11px] text-muted-foreground">
                      Automatically scan grammar issues when pasting long text.
                    </p>
                  </div>
                  <input
                    id="auto-polish-toggle"
                    type="checkbox"
                    checked={autoPolish}
                    onChange={(e) => setAutoPolish(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                  />
                </div>

                {/* Save button */}
                <div className="flex h-10 items-center justify-end border-t border-border pt-4">
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/95 hover:shadow-[0_2px_8px_rgba(47,143,131,0.15)] transition-all cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                  >
                    {saveSettingsSuccess ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Saved Successfully</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </form>

              {/* Danger Zone */}
              <div className="rounded-xl border border-destructive/20 bg-destructive/[0.02] p-6 space-y-4">
                <h3 className="text-sm font-semibold text-destructive flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>Danger Zone</span>
                </h3>
                <p className="text-[12px] text-muted-foreground">
                  Permanently delete all workspace history and clear cached local document backups. This action is irreversible.
                </p>
                <button
                  type="button"
                  onClick={() => alert("Simulated: Workspace data cleared.")}
                  className="rounded-xl border border-destructive/30 bg-transparent px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:border-destructive transition-all duration-150 cursor-pointer"
                >
                  Clear Workspace Data
                </button>
              </div>
            </div>

            {/* Right Column: Account Card */}
            <div className="space-y-6">
              <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  <span>Account Summary</span>
                </h3>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                    JD
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">John Doe</p>
                    <p className="text-[11px] text-muted-foreground">john@shabdora.com</p>
                  </div>
                </div>
                <div className="border-t border-border pt-3 space-y-2 text-[11px] text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Membership:</span>
                    <span className="font-semibold text-foreground">Free Tier</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Monthly Words:</span>
                    <span className="font-semibold text-foreground">1,240 / 10,000</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-6 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Laptop className="h-4 w-4 text-primary" />
                  <span>Theme Choice</span>
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTheme("light")}
                    className={`rounded-xl border p-2 text-center text-xs font-semibold transition-all duration-150 cursor-pointer ${
                      resolvedTheme === "light" ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-sidebar-accent"
                    }`}
                  >
                    Light
                  </button>
                  <button
                    onClick={() => setTheme("dark")}
                    className={`rounded-xl border p-2 text-center text-xs font-semibold transition-all duration-150 cursor-pointer ${
                      resolvedTheme === "dark" ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-sidebar-accent"
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    onClick={() => setTheme("system")}
                    className="rounded-xl border border-border p-2 text-center text-xs font-semibold transition-all duration-150 hover:bg-sidebar-accent cursor-pointer"
                  >
                    System
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Workspace Editor view */
        <div className="flex flex-col flex-1 gap-8 min-h-0">
          {/* Large Hero Section */}
          <div className="space-y-2 max-w-2xl select-none">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
              Refine your writing with Shabdora
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-normal max-w-xl">
              Write naturally, improve clarity, and transform AI-generated text into authentic human writing.
            </p>
          </div>

          {/* Large Editor Card */}
          <div className="flex-1 min-h-0">
            <EditorPlaceholder
              key={`${activeItem}-${editorKey}`}
              activeAction={getEditorAction()}
              initialText={getRecentDocContent(activeItem)}
            />
          </div>

          {/* Quick Actions Grid Section */}
          <div className="space-y-4 select-none shrink-0">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Quick Actions
              </h3>
            </div>
            <QuickActions onActionClick={handleSelectItem} />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
