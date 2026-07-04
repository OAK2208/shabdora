export type ToolType = "humanize" | "rewrite" | "grammar" | "summarize";

export interface AIRequest {
  tool: ToolType;
  text: string;
}

export interface AIResponse {
  success: boolean;
  result: string;
  tokensUsed?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  error?: string;
}

export interface ProviderResponse {
  text: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface ProviderError {
  message: string;
  status?: number;
  code?: string;
}

export interface StreamingChunk {
  text: string;
  done: boolean;
}

// Custom Typed Errors
export class AIError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number = 500
  ) {
    super(message);
    this.name = "AIError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class InvalidRequestError extends AIError {
  constructor(message: string) {
    super(message, "INVALID_REQUEST", 400);
    this.name = "InvalidRequestError";
  }
}

export class MissingApiKeyError extends AIError {
  constructor(message: string) {
    super(message, "MISSING_API_KEY", 500);
    this.name = "MissingApiKeyError";
  }
}

export class ProviderUnavailableError extends AIError {
  constructor(message: string) {
    super(message, "PROVIDER_UNAVAILABLE", 503);
    this.name = "ProviderUnavailableError";
  }
}

export class TimeoutError extends AIError {
  constructor(message: string) {
    super(message, "TIMEOUT", 504);
    this.name = "TimeoutError";
  }
}

export class RateLimitError extends AIError {
  constructor(message: string) {
    super(message, "RATE_LIMIT", 429);
    this.name = "RateLimitError";
  }
}

export class UnknownAIError extends AIError {
  constructor(message: string) {
    super(message, "UNKNOWN_ERROR", 500);
    this.name = "UnknownAIError";
  }
}
