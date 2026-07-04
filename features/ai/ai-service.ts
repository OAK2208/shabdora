import { AIRequest, AIResponse, ProviderResponse } from "./ai-types";
import { AI_PROMPTS } from "./ai-prompts";
import {
  AIError,
  InvalidRequestError,
  MissingApiKeyError,
  ProviderUnavailableError,
  RateLimitError,
  TimeoutError,
  UnknownAIError,
} from "./ai-types";
import { sanitizeRequestText, formatResponseText } from "./ai-utils";

/**
 * Gets the current provider configuration from environment variables.
 * Throws typed errors if critical configurations or API keys are missing.
 */
function getProviderConfig(): { provider: "gemini" | "openai"; apiKey: string } {
  const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const openaiApiKey = process.env.OPENAI_API_KEY;
  
  // Determine provider: use AI_PROVIDER if set, otherwise default to gemini if GEMINI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY exists, then openai
  const provider = process.env.AI_PROVIDER || (geminiApiKey ? "gemini" : (openaiApiKey ? "openai" : undefined));

  if (!provider) {
    throw new MissingApiKeyError(
      "AI provider is not configured. Please set GEMINI_API_KEY, GOOGLE_GENERATIVE_AI_API_KEY, or OPENAI_API_KEY in your environment variables."
    );
  }

  if (provider === "gemini") {
    if (!geminiApiKey) {
      throw new MissingApiKeyError("GEMINI_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY environment variable is missing.");
    }
    return { provider: "gemini", apiKey: geminiApiKey };
  }

  if (provider === "openai") {
    if (!openaiApiKey) {
      throw new MissingApiKeyError("OPENAI_API_KEY environment variable is missing.");
    }
    return { provider: "openai", apiKey: openaiApiKey };
  }

  throw new InvalidRequestError(`Unsupported AI provider configuration: '${provider}'.`);
}

/**
 * Helper to call the Google Gemini API.
 */
async function callGemini(apiKey: string, prompt: string, text: string): Promise<ProviderResponse> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: text,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // Safely parse error details
      const errorData = (await response.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      const errorMessage = errorData.error?.message || `HTTP ${response.status}`;

      if (response.status === 429) {
        throw new RateLimitError("Gemini API rate limit exceeded. Please try again later.");
      }
      if (response.status === 401 || response.status === 403) {
        throw new MissingApiKeyError("Invalid Gemini API credentials or key configuration.");
      }
      if (response.status >= 500) {
        throw new ProviderUnavailableError(`Gemini service error: ${errorMessage}`);
      }
      throw new InvalidRequestError(`Gemini request failed: ${errorMessage}`);
    }

    interface GeminiResponse {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
          }>;
        };
      }>;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        totalTokenCount?: number;
      };
    }

    const data = (await response.json()) as GeminiResponse;
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (candidateText === undefined || candidateText === null) {
      throw new ProviderUnavailableError("Gemini API response did not contain generated text.");
    }

    return {
      text: candidateText,
      promptTokens: data.usageMetadata?.promptTokenCount || 0,
      completionTokens: data.usageMetadata?.candidatesTokenCount || 0,
      totalTokens: data.usageMetadata?.totalTokenCount || 0,
    };
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof AIError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new TimeoutError("Gemini API request timed out after 30 seconds.");
    }
    throw new ProviderUnavailableError(
      error instanceof Error ? error.message : "Failed to connect to Gemini API."
    );
  }
}

/**
 * Helper to call the OpenAI API.
 */
async function callOpenAI(apiKey: string, prompt: string, text: string): Promise<ProviderResponse> {
  const url = "https://api.openai.com/v1/chat/completions";
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: prompt,
          },
          {
            role: "user",
            content: text,
          },
        ],
        temperature: 0.2,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // Safely parse error details
      const errorData = (await response.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      const errorMessage = errorData.error?.message || `HTTP ${response.status}`;

      if (response.status === 429) {
        throw new RateLimitError("OpenAI API rate limit exceeded. Please try again later.");
      }
      if (response.status === 401 || response.status === 403) {
        throw new MissingApiKeyError("Invalid OpenAI API credentials or key configuration.");
      }
      if (response.status >= 500) {
        throw new ProviderUnavailableError(`OpenAI service error: ${errorMessage}`);
      }
      throw new InvalidRequestError(`OpenAI request failed: ${errorMessage}`);
    }

    interface OpenAIResponse {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
    }

    const data = (await response.json()) as OpenAIResponse;
    const choiceText = data.choices?.[0]?.message?.content;

    if (choiceText === undefined || choiceText === null) {
      throw new ProviderUnavailableError("OpenAI API response did not contain choice content.");
    }

    return {
      text: choiceText,
      promptTokens: data.usage?.prompt_tokens || 0,
      completionTokens: data.usage?.completion_tokens || 0,
      totalTokens: data.usage?.total_tokens || 0,
    };
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof AIError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new TimeoutError("OpenAI API request timed out after 30 seconds.");
    }
    throw new ProviderUnavailableError(
      error instanceof Error ? error.message : "Failed to connect to OpenAI API."
    );
  }
}

/**
 * Generative AI service containing the business logic for Shabadora's tools.
 * Exposes a provider-agnostic `generate` API, checking keys dynamically.
 */
export const aiService = {
  async generate(request: AIRequest): Promise<AIResponse> {
    try {
      // 1. Sanitize text
      const sanitizedText = sanitizeRequestText(request.text);

      // 2. Validate tool presence and resolve prompt
      if (!request.tool) {
        throw new InvalidRequestError("Tool name is required.");
      }

      const prompt = AI_PROMPTS[request.tool];
      if (!prompt) {
        throw new InvalidRequestError(
          `Unsupported tool: '${request.tool}'. Valid tools are: humanize, rewrite, grammar, summarize.`
        );
      }

      // 3. Reject empty request texts
      if (!sanitizedText) {
        throw new InvalidRequestError("Text content cannot be empty.");
      }

      // 4. Resolve provider and API keys dynamically
      const { provider, apiKey } = getProviderConfig();

      // 5. Query the configured provider
      let providerResponse: ProviderResponse;
      if (provider === "gemini") {
        providerResponse = await callGemini(apiKey, prompt, sanitizedText);
      } else {
        providerResponse = await callOpenAI(apiKey, prompt, sanitizedText);
      }

      // 6. Clean response formatting and return
      const cleanedResult = formatResponseText(providerResponse.text);

      return {
        success: true,
        result: cleanedResult,
        tokensUsed: {
          promptTokens: providerResponse.promptTokens,
          completionTokens: providerResponse.completionTokens,
          totalTokens: providerResponse.totalTokens,
        },
      };
    } catch (error: unknown) {
      if (error instanceof AIError) {
        throw error;
      }
      throw new UnknownAIError(
        error instanceof Error ? error.message : "An unknown error occurred inside the AI service."
      );
    }
  },
};
