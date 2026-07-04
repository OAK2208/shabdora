"use client";

import React, { createContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { ToolType, Document, WorkspaceContextType, Toast } from "./workspace-types";
import { workspaceService } from "./workspace-service";
import { mapDbWorkspaceToDocument } from "./workspace-utils";
import { useAuth } from "@/features/auth/auth-hooks";
import { callAI, AIClientResponse } from "@/features/ai/ai-client";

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
    if (isProcessing) return; // Prevent switching tools while processing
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

  const abortControllerRef = useRef<AbortController | null>(null);

  const getFriendlyErrorMessage = useCallback((response: AIClientResponse): string => {
    const status = response.status;
    const code = response.code;
    const errorMsg = response.error || "";

    if (status === 401) {
      return "Your session has expired or you are unauthorized. Please log in again.";
    }
    if (status === 403) {
      return "You do not have permission to use this AI tool.";
    }
    if (status === 429 || code === "RATE_LIMIT") {
      return "Too many requests. Please wait a moment and try again.";
    }
    if (status === 503 || code === "PROVIDER_UNAVAILABLE") {
      return "The AI service is temporarily unavailable. Please try again shortly.";
    }
    if (status === 504 || code === "TIMEOUT") {
      return "The request timed out. Please try again with a shorter text.";
    }
    if (status === 500) {
      return "A server error occurred. Please try again later.";
    }
    if (code === "OFFLINE") {
      return "You are offline. Please check your internet connection.";
    }

    const lowerMsg = errorMsg.toLowerCase();
    if (
      lowerMsg.includes("gemini") ||
      lowerMsg.includes("openai") ||
      lowerMsg.includes("google") ||
      lowerMsg.includes("api") ||
      lowerMsg.includes("key") ||
      lowerMsg.includes("credentials") ||
      lowerMsg.includes("provider") ||
      lowerMsg.includes("generative") ||
      lowerMsg.includes("fetch") ||
      lowerMsg.includes("status") ||
      lowerMsg.includes("exception") ||
      lowerMsg.includes("stack") ||
      lowerMsg.includes("trace")
    ) {
      return "An unexpected error occurred with the AI service. Please try again later.";
    }

    return errorMsg || "An unexpected error occurred. Please try again.";
  }, []);

  const handleSetEditorContent = useCallback((content: string) => {
    setEditorContent(content);
    // Persist changes to database
    if (currentWorkspaceId) {
      workspaceService.updateWorkspace(currentWorkspaceId, {
        content: content,
      }).catch((err) => {
        console.error("Failed to auto-save editor changes:", err);
      });
    }
  }, [currentWorkspaceId]);

  const updateEditorTextWithCursorPreservation = useCallback((newContent: string) => {
    const textarea = document.querySelector('textarea[aria-label="Writing workspace canvas"]') as HTMLTextAreaElement | null;
    const start = textarea?.selectionStart;
    const end = textarea?.selectionEnd;

    // Call state and database update
    handleSetEditorContent(newContent);

    // Update in-memory recent documents list
    if (currentWorkspaceId) {
      setRecentDocuments((prev) =>
        prev.map((doc) =>
          doc.id === currentWorkspaceId
            ? { ...doc, content: newContent, lastModified: new Date().toISOString() }
            : doc
        )
      );
    }

    if (textarea && start !== undefined && end !== undefined) {
      setTimeout(() => {
        try {
          textarea.focus();
          const newLen = textarea.value.length;
          textarea.selectionStart = Math.min(start, newLen);
          textarea.selectionEnd = Math.min(end, newLen);
        } catch (e) {
          console.warn("Failed to restore cursor selection:", e);
        }
      }, 50);
    }
  }, [currentWorkspaceId, handleSetEditorContent]);

  const runAITool = useCallback(async (tool: ToolType) => {
    if (!editorContent.trim()) {
      showToast("Text content cannot be empty.", "error");
      return;
    }

    // 1. Abort previous request if any is running
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsProcessing(true);

    try {
      const response = await callAI({ tool, text: editorContent }, controller.signal);

      if (response.success) {
        // Hide the diff panel when content is replaced directly
        setShowDiff(false);
        setRefinedContent("");

        // Replace editor content and preserve cursor position
        updateEditorTextWithCursorPreservation(response.result);
        showToast(`${tool.charAt(0).toUpperCase() + tool.slice(1)} complete.`, "success");
      } else {
        const friendlyMessage = getFriendlyErrorMessage(response);
        showToast(friendlyMessage, "error");
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        // Ignored since request was intentionally aborted
        return;
      }
      showToast("A connection error occurred. Please try again.", "error");
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsProcessing(false);
      }
    }
  }, [editorContent, showToast, getFriendlyErrorMessage, updateEditorTextWithCursorPreservation]);

  const humanize = useCallback(async () => {
    await runAITool("humanize");
  }, [runAITool]);

  const rewrite = useCallback(async () => {
    await runAITool("rewrite");
  }, [runAITool]);

  const grammar = useCallback(async () => {
    await runAITool("grammar");
  }, [runAITool]);

  const summarize = useCallback(async () => {
    await runAITool("summarize");
  }, [runAITool]);

  const handleClearEditor = useCallback(() => {
    setEditorContent("");
    setRefinedContent("");
    setShowDiff(false);
  }, []);

  const handleProcessContent = useCallback(() => {
    runAITool(currentTool);
  }, [currentTool, runAITool]);

  const handleAcceptRefinedContent = useCallback(() => {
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
  }, [currentWorkspaceId, refinedContent]);

  const handleDiscardRefinedContent = useCallback(() => {
    setRefinedContent("");
    setShowDiff(false);
  }, []);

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
        humanize,
        rewrite,
        grammar,
        summarize,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
