"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Clipboard, Trash2, Check, RefreshCw, Undo, Copy, X } from "lucide-react";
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

  const refinedWordCount = refinedContent.trim() ? refinedContent.trim().split(/\s+/).length : 0;
  const refinedReadTime = refinedWordCount > 0 ? Math.max(1, Math.round((refinedWordCount / 200) * 60)) : 0;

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
      className="flex flex-col flex-1 gap-6 h-[65vh] lg:h-[68vh] min-h-0 -mt-6 -mb-6 lg:-mx-12"
      tabIndex={-1}
    >
      {/* Editor Frame */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
        {/* Input Text Box */}
        <div
          className={cn(
            "flex-1 flex flex-col rounded-xl border bg-[#171717] overflow-hidden transition-all duration-150",
            isFocused
              ? "border-[#2F8F83] ring-1 ring-[#2F8F83]/20"
              : "border-[#2A2A2A] shadow-[0_1px_3px_rgba(0,0,0,0.08)]",
            showDiff ? "lg:max-w-[40%] lg:flex-[4]" : "w-full"
          )}
        >
          {/* Editor Header controls */}
          <div className="flex h-11 items-center justify-between border-b border-[#2A2A2A] bg-[#121212] px-4 select-none">
            <span className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">
              Source Text
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePaste}
                aria-label="Paste content from clipboard"
                className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#9CA3AF] hover:bg-[#2A2A2A] hover:text-[#F3F4F6] cursor-pointer transition-all duration-150"
                title="Paste from clipboard"
              >
                <Clipboard className="h-3.5 w-3.5" />
                <span>Paste</span>
              </button>
              <button
                onClick={clearEditor}
                disabled={!editorContent}
                aria-label="Clear source text editor"
                className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#9CA3AF] hover:bg-[#2A2A2A] hover:text-[#DC2626] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#9CA3AF] cursor-pointer transition-all duration-150"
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
              className="flex-1 p-6 pb-16 text-sm bg-transparent border-0 outline-none resize-none text-[#F3F4F6] leading-6 font-normal placeholder:text-[#9CA3AF]/40 focus:ring-0"
              aria-label="Writing workspace canvas"
            />
            {!editorContent && !isFocused && (
              <div className="absolute top-6 left-6 text-sm text-[#9CA3AF]/40 pointer-events-none select-none">
                Start typing or paste your text to begin.
              </div>
            )}
            {editorContent.trim() && (
              <div className="absolute bottom-4 right-4 z-10">
                <button
                  onClick={processContent}
                  disabled={isProcessing}
                  aria-label={`Run AI ${currentTool} tool`}
                  className="flex h-8 items-center gap-1.5 rounded-lg bg-[#2F8F83] px-3.5 text-xs font-medium text-white hover:bg-[#27766D] transition-all duration-150 cursor-pointer disabled:opacity-60 shadow-sm"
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
              </div>
            )}
          </div>

          {/* Editor Footer metadata */}
          <div className="flex h-11 items-center justify-between border-t border-[#2A2A2A] bg-[#121212] px-4 text-xs text-[#9CA3AF] select-none">
            <div className="flex items-center gap-3 font-medium">
              <span>{wordCount} words</span>
              <span className="text-[#2A2A2A]">•</span>
              <span>{charCount} characters</span>
              <span className="text-[#2A2A2A]">•</span>
              <span className={cn(
                "font-medium transition-colors duration-150",
                saveStatus === "saving" && "text-[#9CA3AF] animate-pulse",
                saveStatus === "saved" && "text-[#16A34A]",
                saveStatus === "unsaved" && "text-[#D97706]",
                saveStatus === "failed" && "text-[#DC2626]"
              )}>
                {saveStatus === "idle" && "Idle"}
                {saveStatus === "unsaved" && "Unsaved Changes"}
                {saveStatus === "saving" && "Saving..."}
                {saveStatus === "saved" && "Saved"}
                {saveStatus === "failed" && "Save Failed"}
              </span>
            </div>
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
              className="flex-[1.5] flex flex-col rounded-xl border border-[#2A2A2A] bg-[#171717] overflow-hidden lg:max-w-[60%] lg:flex-[6] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
            >
              {/* Header */}
              <div className="flex h-11 items-center justify-between border-b border-[#2A2A2A] bg-[#121212] px-4 select-none">
                <span className="text-xs font-semibold text-[#2F8F83] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Refined Output</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopy}
                    aria-label="Copy refined output to clipboard"
                    className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#9CA3AF] hover:bg-[#2A2A2A] hover:text-[#F3F4F6] cursor-pointer transition-all duration-150"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2F8F83]" />
                        <span className="text-[#2F8F83] font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={discardRefinedContent}
                    aria-label="Close refined output preview panel"
                    className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#9CA3AF] hover:bg-[#2A2A2A] hover:text-[#DC2626] cursor-pointer transition-all duration-150"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              {/* Refined Content */}
              <div className="relative flex-1 flex flex-col min-h-0">
                <div className="flex-1 p-6 pb-16 text-sm overflow-y-auto leading-7 text-[#F3F4F6] whitespace-pre-wrap selection:bg-[#2F8F83]/20 bg-[#171717]">
                  {refinedContent}
                </div>
                <div className="absolute bottom-4 right-4 z-10">
                  <button
                    onClick={acceptRefinedContent}
                    aria-label="Apply refined output to source editor"
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-[#2F8F83] px-3.5 text-xs font-medium text-white hover:bg-[#27766D] transition-all duration-150 cursor-pointer shadow-sm"
                    title="Replace original text with refined version"
                  >
                    <Undo className="h-3.5 w-3.5" />
                    <span>Apply</span>
                  </button>
                </div>
              </div>

              {/* Refined Footer metadata */}
              <div className="flex h-11 items-center border-t border-[#2A2A2A] bg-[#121212] px-4 text-xs text-[#9CA3AF] select-none font-medium">
                <span>{refinedWordCount} words</span>
                <span className="mx-2 text-[#2A2A2A]">•</span>
                <span>{refinedReadTime} sec read</span>
                <span className="mx-2 text-[#2A2A2A]">•</span>
                <span>Gemini 2.5 Flash</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
