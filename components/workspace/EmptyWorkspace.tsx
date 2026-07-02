"use client";

import React from "react";
import QuickActions from "./QuickActions";
import { PenTool, Sparkles } from "lucide-react";
import { useWorkspace } from "@/features/workspace/workspace-hooks";
import { ToolType } from "@/features/workspace/workspace-types";

export default function EmptyWorkspace() {
  const { createWorkspace } = useWorkspace();

  const handleStartWorkspace = async (action: string) => {
    if (action === "blank") {
      await createWorkspace();
    } else {
      await createWorkspace(action as ToolType);
    }
  };

  return (
    <div className="flex flex-col items-center justify-start flex-1 pt-6 pb-4 sm:pt-10 text-center max-w-4xl mx-auto space-y-10">
      {/* Large Hero Section */}
      <div className="space-y-3 max-w-2xl select-none">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="h-[18px] w-[18px]" strokeWidth={2.2} />
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-heading">
          Refine your writing with Shabdora
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground/80 leading-relaxed">
          Write naturally, improve clarity, and transform AI-generated text into authentic human writing.
        </p>
      </div>

      {/* Primary Action Card: Blank Document */}
      <div className="w-full max-w-xl">
        <button
          onClick={() => handleStartWorkspace("blank")}
          className="group flex w-full items-center justify-between rounded-xl border border-border bg-card p-4.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.01)] hover:border-primary/50 hover:shadow-[0_4px_12px_rgba(0,0,0,0.02)] transition-all duration-200 cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-150">
              <PenTool className="h-[18px] w-[18px]" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Start with a blank canvas
              </h3>
              <p className="text-[12px] text-muted-foreground">
                Paste your text directly and customize your writing options.
              </p>
            </div>
          </div>
          <div className="flex items-center text-muted-foreground group-hover:text-primary transition-colors text-xs font-semibold gap-1">
            <span>Open editor</span>
            <span className="text-sm">→</span>
          </div>
        </button>
      </div>

      {/* Quick Actions Title */}
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-3 select-none">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Or choose a quick template
          </h3>
        </div>

        {/* Quick Actions Grid */}
        <QuickActions />
      </div>
    </div>
  );
}
