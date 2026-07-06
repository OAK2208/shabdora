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
      <div className="space-y-4 max-w-2xl select-none">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2F8F83]/10 text-[#2F8F83]">
          <Sparkles className="h-[18px] w-[18px]" strokeWidth={2.2} />
        </div>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F4F6] font-heading">
          Refine your writing with Shabdora
        </h2>
        <p className="text-sm sm:text-base text-[#9CA3AF] leading-6 font-normal">
          Write naturally, improve clarity, and transform AI-generated text into authentic human writing.
        </p>
      </div>

      {/* Primary Action Card: Blank Document */}
      <div className="w-full max-w-xl">
        <button
          onClick={() => handleStartWorkspace("blank")}
          className="group flex w-full items-center justify-between rounded-xl border border-[#2A2A2A] bg-[#171717] p-5 text-left shadow-sm hover:border-[#2F8F83]/50 hover:bg-[#2A2A2A]/20 hover:shadow-[0_2px_6px_rgba(0,0,0,0.05)] transition-all duration-150 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#2F8F83]"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2F8F83]/10 text-[#2F8F83] group-hover:bg-[#2F8F83] group-hover:text-white transition-all duration-150">
              <PenTool className="h-[18px] w-[18px]" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F3F4F6]">
                Start with a blank canvas
              </h3>
              <p className="text-xs text-[#9CA3AF] font-normal leading-normal">
                Paste your text directly and customize your writing options.
              </p>
            </div>
          </div>
          <div className="flex items-center text-[#9CA3AF] group-hover:text-[#2F8F83] transition-colors text-xs font-medium gap-1">
            <span>Open editor</span>
            <span className="text-sm">→</span>
          </div>
        </button>
      </div>

      {/* Quick Actions Title */}
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-4 select-none">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
            Or choose a quick template
          </h3>
        </div>

        {/* Quick Actions Grid */}
        <QuickActions />
      </div>
    </div>
  );
}
