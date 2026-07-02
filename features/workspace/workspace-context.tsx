"use client";

import React, { createContext, useState, useEffect, ReactNode, useCallback } from "react";
import { ToolType, Document, WorkspaceContextType, Toast } from "./workspace-types";
import { workspaceService } from "./workspace-service";
import { mapDbWorkspaceToDocument } from "./workspace-utils";
import { useAuth } from "@/features/auth/auth-hooks";

let toastIdCounter = 0;

export const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [currentTool, setCurrentTool] = useState<ToolType>("humanize");
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState<string>("");
  const [refinedContent, setRefinedContent] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showDiff, setShowDiff] = useState<boolean>(false);
  const [recentDocuments, setRecentDocuments] = useState<Document[]>([]);
  const [activeView, setActiveView] = useState<"workspace" | "settings">("workspace");
  const [loading, setLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Toast helpers
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    const id = `toast-${toastIdCounter++}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  // Fetch workspaces on user load
  useEffect(() => {
    const loadWorkspaces = async () => {
      if (!user) {
        setRecentDocuments([]);
        setCurrentWorkspaceId(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await workspaceService.fetchWorkspaces();
        if (error) {
          showToast(error.message || "Failed to load workspaces.", "error");
        } else if (data) {
          const mapped = data.map(mapDbWorkspaceToDocument);
          setRecentDocuments(mapped);
        }
      } catch (err) {
        console.error("Error fetching workspaces:", err);
        showToast("Network failure. Unable to fetch workspaces.", "error");
      } finally {
        setLoading(false);
      }
    };

    loadWorkspaces();
  }, [user, showToast]);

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

    // If a workspace is open, we can update its default tool setting
    if (currentWorkspaceId) {
      workspaceService.updateWorkspace(currentWorkspaceId, {
        default_tool: tool,
      }).catch((err) => {
        console.error("Failed to persist default tool selection:", err);
      });
    }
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

  const handleCreateWorkspace = async (defaultTool: ToolType = "humanize") => {
    const tempId = `temp-${Math.random().toString(36).substring(2, 9)}`;
    const newDoc: Document = {
      id: tempId,
      title: "Untitled Workspace",
      content: "",
      defaultTool: defaultTool,
      lastModified: new Date().toISOString(),
    };

    // Optimistic UI update
    setRecentDocuments((prev) => [newDoc, ...prev]);
    setCurrentWorkspaceId(tempId);
    setEditorContent("");
    setCurrentTool(defaultTool);
    setRefinedContent("");
    setShowDiff(false);
    setActiveView("workspace");

    try {
      const { data, error } = await workspaceService.createWorkspace(
        newDoc.title,
        newDoc.content,
        newDoc.defaultTool
      );

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        const createdDoc = mapDbWorkspaceToDocument(data);
        // Replace temporary item with real saved record
        setRecentDocuments((prev) =>
          prev.map((doc) => (doc.id === tempId ? createdDoc : doc))
        );
        setCurrentWorkspaceId(createdDoc.id);
        showToast("Workspace created successfully.", "success");
      }
    } catch (err: unknown) {
      console.error("Error creating workspace:", err);
      // Revert optimistic update
      setRecentDocuments((prev) => prev.filter((doc) => doc.id !== tempId));
      setCurrentWorkspaceId(null);
      const errMsg = err instanceof Error ? err.message : "Permission denied or network failure. Workspace creation failed.";
      showToast(errMsg, "error");
    }
  };

  const handleRenameWorkspace = async (id: string, newTitle: string) => {
    if (!newTitle.trim()) {
      showToast("Workspace name cannot be empty.", "error");
      return;
    }

    const doc = recentDocuments.find((d) => d.id === id);
    if (!doc) return;

    const oldTitle = doc.title;

    // Optimistic UI update
    setRecentDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, title: newTitle } : d))
    );

    try {
      const { error } = await workspaceService.updateWorkspace(id, {
        name: newTitle,
      });

      if (error) {
        throw new Error(error.message);
      }
      showToast("Workspace renamed.", "success");
    } catch (err: unknown) {
      console.error("Error renaming workspace:", err);
      // Rollback optimistic update
      setRecentDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, title: oldTitle } : d))
      );
      const errMsg = err instanceof Error ? err.message : "Failed to rename workspace. Database error.";
      showToast(errMsg, "error");
    }
  };

  const handleDeleteWorkspace = async (id: string) => {
    const docToDelete = recentDocuments.find((d) => d.id === id);
    if (!docToDelete) return;

    // Optimistic UI update: Remove item from list
    const remaining = recentDocuments.filter((d) => d.id !== id);
    setRecentDocuments(remaining);

    // Switch selection if active item is deleted
    if (currentWorkspaceId === id) {
      if (remaining.length > 0) {
        handleSelectDocument(remaining[0].id);
      } else {
        setCurrentWorkspaceId(null);
        setEditorContent("");
        setRefinedContent("");
        setShowDiff(false);
      }
    }

    try {
      const { error } = await workspaceService.deleteWorkspace(id);
      if (error) {
        throw new Error(error.message);
      }
      showToast("Workspace deleted.", "success");
    } catch (err: unknown) {
      console.error("Error deleting workspace:", err);
      // Revert optimistic delete by re-inserting
      setRecentDocuments((prev) => [docToDelete, ...prev].sort((a, b) => 
        new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
      ));
      if (currentWorkspaceId === null || currentWorkspaceId === id) {
        setCurrentWorkspaceId(docToDelete.id);
        setEditorContent(docToDelete.content);
        setCurrentTool(docToDelete.defaultTool);
      }
      const errMsg = err instanceof Error ? err.message : "Permission denied or network failure. Deletion failed.";
      showToast(errMsg, "error");
    }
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

    // Save content to Supabase if workspace is open
    if (currentWorkspaceId) {
      workspaceService.updateWorkspace(currentWorkspaceId, {
        content: refinedContent,
      }).catch((err) => {
        console.error("Failed to save refined content changes:", err);
      });
    }
  };

  const handleDiscardRefinedContent = () => {
    setRefinedContent("");
    setShowDiff(false);
  };

  // Expose content updates to let page trigger save manually or sync
  const handleSetEditorContent = (content: string) => {
    setEditorContent(content);
    // Persist changes to database
    if (currentWorkspaceId) {
      workspaceService.updateWorkspace(currentWorkspaceId, {
        content: content,
      }).catch((err) => {
        console.error("Failed to auto-save editor changes:", err);
      });
    }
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
        loading,
        toasts,
        setTool: handleSetTool,
        setEditorContent: handleSetEditorContent,
        selectDocument: handleSelectDocument,
        createWorkspace: handleCreateWorkspace,
        renameWorkspace: handleRenameWorkspace,
        deleteWorkspace: handleDeleteWorkspace,
        processContent: handleProcessContent,
        acceptRefinedContent: handleAcceptRefinedContent,
        discardRefinedContent: handleDiscardRefinedContent,
        clearEditor: handleClearEditor,
        setActiveView,
        removeToast,
        showToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
