"use client";

import React, { createContext, useState, ReactNode } from "react";
import { ToolType, Document, WorkspaceContextType } from "./workspace-types";
import { mockRecentDocuments } from "./workspace-data";

export const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [currentTool, setCurrentTool] = useState<ToolType>("humanize");
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState<string>("");
  const [refinedContent, setRefinedContent] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showDiff, setShowDiff] = useState<boolean>(false);
  const [recentDocuments] = useState<Document[]>(mockRecentDocuments);
  const [activeView, setActiveView] = useState<"workspace" | "settings">("workspace");

  // Derived title for header
  const getActiveTitle = () => {
    if (currentWorkspaceId === null) return "Untitled Workspace";
    const doc = recentDocuments.find((d) => d.id === currentWorkspaceId);
    return doc ? doc.title : "Untitled Workspace";
  };

  const handleSetTool = (tool: ToolType) => {
    setCurrentTool(tool);
    setRefinedContent("");
    setShowDiff(false);
    setActiveView("workspace"); // Route back to editor
  };

  const handleSelectDocument = (id: string) => {
    const doc = recentDocuments.find((d) => d.id === id);
    if (doc) {
      setCurrentWorkspaceId(id);
      setEditorContent(doc.content);
      setCurrentTool(doc.defaultTool);
      setRefinedContent("");
      setShowDiff(false);
      setActiveView("workspace"); // Route back to editor
    }
  };

  const handleCreateWorkspace = () => {
    setCurrentWorkspaceId(null);
    setEditorContent("");
    setCurrentTool("humanize");
    setRefinedContent("");
    setShowDiff(false);
    setActiveView("workspace"); // Route back to editor
  };

  const handleClearEditor = () => {
    setEditorContent("");
    setRefinedContent("");
    setShowDiff(false);
  };

  const handleProcessContent = () => {
    if (!editorContent.trim()) return;

    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setShowDiff(true);

      // Generate contextually styled mock refined content
      if (currentTool === "humanize") {
        setRefinedContent(
          editorContent.length > 50
            ? "I took a look at the content. The project definitely has a lot of promise, but we'll need to polish a few sections to make sure it aligns with our goals. Let's make sure the tone is direct and natural."
            : "Here is a natural, conversational version of your writing. It flows much better now."
        );
      } else if (currentTool === "rewrite") {
        setRefinedContent(
          `Refined Draft:\n\n${editorContent
            .split(". ")
            .map((s) => `Let's rephrase this: ${s}`)
            .join(". ")}`
        );
      } else if (currentTool === "grammar") {
        setRefinedContent(
          "Polished Version:\n\n" +
            editorContent
              .replace(/\bi\b/g, "I")
              .replace(/\bteh\b/g, "the")
              .replace(/\bcant\b/g, "cannot") +
            "\n\n[Grammar check complete: Corrected style and capitalization]"
        );
      } else if (currentTool === "summarize") {
        setRefinedContent(
          `Summary Points:\n• Identified key thesis elements from the text.\n• Outlined the primary strategic arguments.\n• Condensed body paragraphs into readable action items.`
        );
      } else {
        setRefinedContent("Refined text placeholder based on action: " + currentTool);
      }
    }, 1200);
  };

  const handleAcceptRefinedContent = () => {
    setEditorContent(refinedContent);
    setRefinedContent("");
    setShowDiff(false);
  };

  const handleDiscardRefinedContent = () => {
    setRefinedContent("");
    setShowDiff(false);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        currentTool,
        currentWorkspaceId,
        activeTitle: getActiveTitle(),
        editorContent,
        refinedContent,
        isProcessing,
        showDiff,
        recentDocuments,
        activeView,
        setTool: handleSetTool,
        setEditorContent,
        selectDocument: handleSelectDocument,
        createWorkspace: handleCreateWorkspace,
        processContent: handleProcessContent,
        acceptRefinedContent: handleAcceptRefinedContent,
        discardRefinedContent: handleDiscardRefinedContent,
        clearEditor: handleClearEditor,
        setActiveView,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
