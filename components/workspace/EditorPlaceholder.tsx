"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Clipboard, Trash2, Check, RefreshCw, Undo, Copy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useWorkspace } from "@/features/workspace/workspace-hooks";
import { toolMetadataMap } from "@/features/workspace/workspace-data";
import { cn } from "@/lib/utils";

export default function EditorPlaceholder() {
  const {
    currentTool,
    currentWorkspaceId,
    editorContent,
    refinedContent,
    isProcessing,
    showDiff,
    saveStatus,
    setEditorContent,
    processContent,
    acceptRefinedContent,
    discardRefinedContent,
    clearEditor,
    forceSave,
    showToast,
  } = useWorkspace();

  const [isFocused, setIsFocused] = useState(false);
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevShowDiff = useRef(showDiff);

  // Auto-focus when currentWorkspaceId changes (opening or creating a workspace)
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      // Keep cursor position at the end when loading a document
      const len = textareaRef.current.value.length;
      textareaRef.current.selectionStart = len;
      textareaRef.current.selectionEnd = len;
    }
  }, [currentWorkspaceId]);

  // Restore focus to editor when preview panel is closed
  useEffect(() => {
    if (prevShowDiff.current && !showDiff) {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
    prevShowDiff.current = showDiff;
  }, [showDiff]);

  const wordCount = editorContent.trim() ? editorContent.trim().split(/\s+/).length : 0;
  const charCount = editorContent.length;

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setEditorContent(editorContent + clipboardText);
    } catch {
      alert("Please paste directly using Ctrl+V or ⌘V.");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(refinedContent || editorContent);
    setCopied(true);
    showToast("Text copied to clipboard.", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  // Keyboard shortcut listener
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Ctrl + Enter -> Run currently selected AI tool
    if (e.ctrlKey && e.key === "Enter") {
      e.preventDefault();
      if (editorContent.trim() && !isProcessing) {
        processContent();
      }
    }

    // Ctrl + S -> Prevent default browser save dialog, run forceSave immediately
    if (e.ctrlKey && e.key === "s") {
      e.preventDefault();
      forceSave();
    }

    // Esc -> Close preview panel if open
    if (e.key === "Escape") {
      if (showDiff) {
        e.preventDefault();
        discardRefinedContent();
      }
    }
  };

  // Plain-text paste handler to strip rich formats while preserving breaks/spacing
  const handleTextareaPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;

    const newValue = value.substring(0, start) + text + value.substring(end);
    setEditorContent(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
    }, 0);
  };

  // Drag & drop plain-text selection replacement handlers
  const handleDragOver = (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const text = e.dataTransfer.getData("text/plain");
    if (!text) return; // Ignore unsupported drop items (e.g. files)

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;

    const newValue = value.substring(0, start) + text + value.substring(end);
    setEditorContent(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
    }, 0);
  };

  const activeToolMeta = toolMetadataMap[currentTool];

  return (
    <div
      onKeyDown={handleKeyDown}
      className="flex flex-col flex-1 gap-6 h-full min-h-0"
      tabIndex={-1} // Allow capturing keyboard events on container
    >
      {/* Editor Frame */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
        {/* Input Text Box */}
        <div
          className={cn(
            "flex-1 flex flex-col rounded-xl border bg-card overflow-hidden transition-all duration-150",
            isFocused ? "border-primary ring-1 ring-primary/45" : "border-border shadow-[0_1px_3px_rgba(0,0,0,0.015)]",
            showDiff ? "lg:max-w-[50%]" : "w-full"
          )}
        >
          {/* Editor Header controls */}
          <div className="flex h-11 items-center justify-between border-b border-border bg-sidebar/30 px-3.5 select-none">
            <span className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider">
              Source Text
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePaste}
                aria-label="Paste content from clipboard"
                className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-foreground cursor-pointer transition-colors duration-150"
                title="Paste from clipboard"
              >
                <Clipboard className="h-3.5 w-3.5" />
                <span>Paste</span>
              </button>
              <button
                onClick={clearEditor}
                disabled={!editorContent}
                aria-label="Clear source text editor"
                className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-destructive disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground cursor-pointer transition-colors duration-150"
                title="Clear text"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Text Area Container */}
          <div className="relative flex-1 flex flex-col min-h-0">
            <textarea
              ref={textareaRef}
              value={editorContent}
              onChange={(e) => setEditorContent(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onPaste={handleTextareaPaste}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              readOnly={isProcessing}
              placeholder={!editorContent && !isFocused ? "" : activeToolMeta.editorPlaceholder}
              className="flex-1 p-6 text-sm bg-transparent border-0 outline-none resize-none text-foreground leading-relaxed placeholder:text-muted-foreground/50 focus:ring-0"
              aria-label="Writing workspace canvas"
            />
            {!editorContent && !isFocused && (
              <div className="absolute top-6 left-6 text-sm text-muted-foreground/35 pointer-events-none select-none">
                Start typing or paste your text to begin.
              </div>
            )}
          </div>

          {/* Editor Footer metadata */}
          <div className="flex h-11 items-center justify-between border-t border-border bg-sidebar/10 px-4 text-[11px] text-muted-foreground select-none">
            <div className="flex items-center gap-3 font-medium">
              <span>{wordCount} words</span>
              <span className="text-border">•</span>
              <span>{charCount} characters</span>
              <span className="text-border">•</span>
              <span className={cn(
                "font-semibold transition-colors duration-150",
                saveStatus === "saving" && "text-muted-foreground animate-pulse",
                saveStatus === "saved" && "text-primary font-bold",
                saveStatus === "unsaved" && "text-amber-500 font-bold",
                saveStatus === "failed" && "text-destructive font-bold"
              )}>
                {saveStatus === "idle" && "Idle"}
                {saveStatus === "unsaved" && "Unsaved Changes"}
                {saveStatus === "saving" && "Saving..."}
                {saveStatus === "saved" && "Saved"}
                {saveStatus === "failed" && "Save Failed"}
              </span>
            </div>
            {editorContent.trim() && (
              <button
                onClick={processContent}
                disabled={isProcessing}
                aria-label={`Run AI ${currentTool} tool`}
                className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-1.5 text-[11px] font-bold text-primary-foreground hover:bg-primary/95 hover:shadow-[0_2px_8px_rgba(47,143,131,0.15)] transition-all cursor-pointer disabled:opacity-60 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      Run {currentTool.charAt(0).toUpperCase() + currentTool.slice(1)}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Refined side-by-side Output Panel */}
        <AnimatePresence>
          {showDiff && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="flex-1 flex flex-col rounded-xl border border-border bg-card overflow-hidden lg:max-w-[50%] shadow-[0_1px_3px_rgba(0,0,0,0.015)]"
            >
              {/* Header */}
              <div className="flex h-11 items-center justify-between border-b border-border bg-sidebar/30 px-3.5 select-none">
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Refined Output</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopy}
                    aria-label="Copy refined output to clipboard"
                    className="flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-foreground cursor-pointer transition-colors duration-150"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-primary" />
                        <span className="text-primary font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={acceptRefinedContent}
                    aria-label="Apply refined output to source editor"
                    className="flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-primary/10 cursor-pointer transition-colors duration-150"
                    title="Replace original text with refined version"
                  >
                    <Undo className="h-3.5 w-3.5" />
                    <span>Apply</span>
                  </button>
                </div>
              </div>

              {/* Refined Content */}
              <div className="flex-1 p-6 text-sm overflow-y-auto leading-relaxed text-foreground whitespace-pre-wrap selection:bg-primary/20 bg-primary/[0.01]">
                {refinedContent}
              </div>

              {/* Close Bar */}
              <div className="flex h-11 items-center justify-end border-t border-border bg-sidebar/10 px-4">
                <button
                  onClick={discardRefinedContent}
                  aria-label="Close refined output preview panel"
                  className="text-[11px] font-bold text-muted-foreground hover:text-foreground cursor-pointer transition-colors duration-150"
                >
                  Close panel
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
