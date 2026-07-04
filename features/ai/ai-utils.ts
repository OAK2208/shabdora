/**
 * Utility helpers for AI backend functions.
 */

/**
 * Validates text properties such as type, emptiness, and length.
 * Rejects empty requests and enforces length bounds.
 */
export function validateText(text: unknown): { isValid: boolean; error?: string } {
  if (typeof text !== "string") {
    return { isValid: false, error: "Text must be a string." };
  }
  
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { isValid: false, error: "Text content cannot be empty." };
  }
  
  const MAX_LENGTH = 50000; // 50k characters limit for a single block of input text
  if (trimmed.length > MAX_LENGTH) {
    return { isValid: false, error: `Text exceeds maximum length of ${MAX_LENGTH} characters.` };
  }
  
  return { isValid: true };
}

/**
 * Estimates token count based on words and characters.
 * Assumes average token is about 4 characters or 0.75 words.
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  
  const trimmed = text.trim();
  const wordCount = trimmed.split(/\s+/).length;
  const charCount = trimmed.length;
  
  // Estimate tokens based on both methods and take the maximum for safety
  const tokenEstChar = Math.ceil(charCount / 4);
  const tokenEstWord = Math.ceil(wordCount / 0.75);
  
  return Math.max(tokenEstChar, tokenEstWord);
}

/**
 * Sanitizes input text by trimming whitespace and removing ASCII control characters
 * while keeping standard formatting like newlines and tabs.
 */
export function sanitizeRequestText(text: string): string {
  if (!text) return "";
  
  // Strips characters in the ASCII control range (except tab and newlines)
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, "").trim();
}

/**
 * Formats response text to clean up unnecessary quotation marks or markdown wrappers.
 */
export function formatResponseText(text: string): string {
  if (!text) return "";
  
  let formatted = text.trim();
  
  // Strip markdown code block wraps (e.g. ```markdown ... ```)
  if (formatted.startsWith("```")) {
    const lines = formatted.split("\n");
    if (lines.length > 2 && lines[0].startsWith("```") && lines[lines.length - 1] === "```") {
      formatted = lines.slice(1, -1).join("\n").trim();
    } else {
      formatted = formatted.replace(/^```[a-zA-Z]*\n?|```$/g, "").trim();
    }
  }
  
  // Strip outer quotes if model wrapped output in quotes
  if (
    (formatted.startsWith('"') && formatted.endsWith('"')) ||
    (formatted.startsWith("'") && formatted.endsWith("'"))
  ) {
    formatted = formatted.substring(1, formatted.length - 1).trim();
  }
  
  return formatted;
}
