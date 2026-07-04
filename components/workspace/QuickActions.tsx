"use client";

import React from "react";
import QuickActionCard from "./QuickActionCard";
import { Sparkles, RefreshCw, CheckSquare, FileText } from "lucide-react";
import { useWorkspace } from "@/features/workspace/workspace-hooks";
import { ToolType } from "@/features/workspace/workspace-types";

interface QuickActionsProps {
  className?: string;
}

export default function QuickActions({ className = "" }: QuickActionsProps) {
  const { currentTool, setTool, isProcessing } = useWorkspace();

  const actions = [
    {
      id: "humanize",
      title: "Humanize",
      description: "Remove robotic phrasing and convert AI text into natural, readable prose.",
      icon: Sparkles,
    },
    {
      id: "rewrite",
      title: "Rewrite",
      description: "Rephrase sentences, adjust tone, and polish sentences for better flow.",
      icon: RefreshCw,
    },
    {
      id: "grammar",
      title: "Grammar",
      description: "Scan your text for spelling errors, formatting issues, and flow problems.",
      icon: CheckSquare,
    },
    {
      id: "summarize",
      title: "Summarize",
      description: "Condense research papers, essays, or articles into structured bullet points.",
      icon: FileText,
    },
  ];

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {actions.map((act) => (
        <QuickActionCard
          key={act.id}
          title={act.title}
          description={act.description}
          icon={act.icon}
          active={currentTool === act.id}
          onClick={() => setTool(act.id as ToolType)}
          disabled={isProcessing}
        />
      ))}
    </div>
  );
}
