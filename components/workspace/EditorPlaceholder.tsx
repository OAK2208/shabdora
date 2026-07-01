"use client";

import React, { useState } from "react";
import { Sparkles, Clipboard, Trash2, Check, RefreshCw, Undo, Copy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface EditorPlaceholderProps {
  activeAction: string;
  initialText?: string;
  onActionComplete?: (original: string, refined: string) => void;
}

export default function EditorPlaceholder({ activeAction, initialText = "" }: EditorPlaceholderProps) {
  const [text, setText] = useState(initialText);
  const [isProcessing, setIsProcessing] = useState(false);
  const [refinedText, setRefinedText] = useState("");
  const [showDiff, setShowDiff] = useState(false);
  const [copied, setCopied] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText((prev) => prev + clipboardText);
    } catch {
      // Fallback
      alert("Please paste directly using Ctrl+V or ⌘V.");
    }
  };

  const handleClear = () => {
    setText("");
    setRefinedText("");
    setShowDiff(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(refinedText || text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulate premium AI processing
  const handleProcess = () => {
    if (!text.trim()) return;

    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setShowDiff(true);

      // Generate contextually styled mock refined content
      if (activeAction === "humanize") {
        setRefinedText(
          text.length > 50
            ? "I took a look at the content. The project definitely has a lot of promise, but we'll need to polish a few sections to make sure it aligns with our goals. Let's make sure the tone is direct and natural."
            : "Here is a natural, conversational version of your writing. It flows much better now."
        );
      } else if (activeAction === "rewrite") {
        setRefinedText(
          `Refined Draft:\n\n${text
            .split(". ")
            .map((s) => `Let's rephrase this: ${s}`)
            .join(". ")}`
        );
      } else if (activeAction === "grammar") {
        setRefinedText(
          "Polished Version:\n\n" +
            text
              .replace(/\bi\b/g, "I")
              .replace(/\bteh\b/g, "the")
              .replace(/\bcant\b/g, "cannot") +
            "\n\n[Grammar check complete: Corrected style and capitalization]"
        );
      } else if (activeAction === "summarize") {
        setRefinedText(
          `Summary Points:\n• Identified key thesis elements from the text.\n• Outlined the primary strategic arguments.\n• Condensed body paragraphs into readable action items.`
        );
      } else {
        setRefinedText("Refined text placeholder based on action: " + activeAction);
      }
    }, 1200);
  };

  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="flex flex-col flex-1 gap-6 h-full min-h-0">
      {/* Editor Frame */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-0">
        {/* Input Text Box */}
        <div
          className={cn(
            "flex-1 flex flex-col rounded-xl border bg-card overflow-hidden transition-all duration-150",
            isFocused ? "border-primary ring-1 ring-primary/45" : "border-border shadow-[0_1px_3px_rgba(0,0,0,0.015)]",
            showDiff ? "md:max-w-[50%]" : "w-full"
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
                className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-foreground cursor-pointer transition-colors duration-150"
                title="Paste from clipboard"
              >
                <Clipboard className="h-3.5 w-3.5" />
                <span>Paste</span>
              </button>
              <button
                onClick={handleClear}
                disabled={!text}
                className="flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-destructive disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground cursor-pointer transition-colors duration-150"
                title="Clear text"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Text Area */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Paste or start writing here..."
            className="flex-1 p-6 text-sm bg-transparent border-0 outline-none resize-none text-foreground leading-relaxed placeholder:text-muted-foreground/50 focus:ring-0"
            aria-label="Writing workspace canvas"
          />

          {/* Editor Footer metadata */}
          <div className="flex h-11 items-center justify-between border-t border-border bg-sidebar/10 px-4 text-[11px] text-muted-foreground select-none">
            <div className="flex items-center gap-3 font-medium">
              <span>{wordCount} words</span>
              <span className="text-border">•</span>
              <span>{charCount} characters</span>
            </div>
            {text.trim() && (
              <button
                onClick={handleProcess}
                disabled={isProcessing}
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
                      Run {activeAction.charAt(0).toUpperCase() + activeAction.slice(1)}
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
              className="flex-1 flex flex-col rounded-xl border border-border bg-card overflow-hidden md:max-w-[50%] shadow-[0_1px_3px_rgba(0,0,0,0.015)]"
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
                    onClick={() => {
                      setText(refinedText);
                      setShowDiff(false);
                    }}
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
                {refinedText}
              </div>

              {/* Close Bar */}
              <div className="flex h-11 items-center justify-end border-t border-border bg-sidebar/10 px-4">
                <button
                  onClick={() => setShowDiff(false)}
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
