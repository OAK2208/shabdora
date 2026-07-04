import { AIRequest, AIResponse } from "./ai-types";

export interface AIClientResponse extends AIResponse {
  code?: string;
  status?: number;
}

/**
 * Communicates with the backend AI endpoint.
 * Accepts an AbortSignal to allow request cancellation.
 */
export async function callAI(request: AIRequest, signal?: AbortSignal): Promise<AIClientResponse> {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
      signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        result: "",
        error: data?.error || `HTTP error ${response.status}`,
        code: data?.code || "HTTP_ERROR",
        status: response.status,
      };
    }

    if (!data) {
      return {
        success: false,
        result: "",
        error: "Malformed server response.",
        code: "MALFORMED_RESPONSE",
        status: 500,
      };
    }

    return {
      ...data,
      status: response.status,
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error; // Propagate abort signal errors to be handled by caller
    }

    // Determine if offline
    if (typeof window !== "undefined" && !window.navigator.onLine) {
      return {
        success: false,
        result: "",
        error: "You are offline. Please check your internet connection.",
        code: "OFFLINE",
        status: 0,
      };
    }

    return {
      success: false,
      result: "",
      error: error instanceof Error ? error.message : "Unknown connection error",
      code: "NETWORK_ERROR",
      status: 0,
    };
  }
}
