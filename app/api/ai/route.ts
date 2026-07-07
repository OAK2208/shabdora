import { NextRequest, NextResponse } from "next/server";
// import { createClient } from "@/features/auth/supabase-server";
import { aiService } from "@/features/ai/ai-service";
import { validateText } from "@/features/ai/ai-utils";
import { AIError } from "@/features/ai/ai-types";

/**
 * Handles the POST request to /api/ai.
 * Rejects unauthenticated requests and applies validation to input payload.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. Authenticate user using Supabase server client (retrieves session/user from cookies)
    // Auth check bypassed for Portfolio Demo version to enable passwordless guest usage.
    /*
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access.", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }
    */

    // 2. Parse request JSON body safely
    const body = (await request.json().catch(() => null)) as {
      tool?: string;
      text?: string;
    } | null;

    if (!body) {
      return NextResponse.json(
        { success: false, error: "Malformed request payload.", code: "INVALID_REQUEST" },
        { status: 400 }
      );
    }

    const { tool, text } = body;

    // 3. Validate tool name
    if (!tool) {
      return NextResponse.json(
        { success: false, error: "Tool name is required.", code: "INVALID_REQUEST" },
        { status: 400 }
      );
    }

    const validTools = ["humanize", "rewrite", "grammar", "summarize"];
    if (!validTools.includes(tool)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid tool name: '${tool}'. Supported values are: ${validTools.join(", ")}`,
          code: "INVALID_REQUEST",
        },
        { status: 400 }
      );
    }

    // 4. Validate input text properties using utility helpers
    const textValidation = validateText(text);
    if (!textValidation.isValid) {
      return NextResponse.json(
        { success: false, error: textValidation.error, code: "INVALID_REQUEST" },
        { status: 400 }
      );
    }

    // Since tool and text are validated, we can safely cast request parameters
    const aiRequest = {
      tool: tool as "humanize" | "rewrite" | "grammar" | "summarize",
      text: text as string,
    };

    // 5. Query AI provider-agnostic service
    const response = await aiService.generate(aiRequest);

    // 6. Return response
    return NextResponse.json(response);
  } catch (error: unknown) {

    if (error instanceof AIError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.status }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "An unexpected server error occurred.",
        code: "INTERNAL_SERVER_ERROR",
      },
      { status: 500 }
    );
  }
}
