import { supabase } from "@/features/auth/supabase-client";
import { DbWorkspace, ToolType } from "./workspace-types";
import { PostgrestError } from "@supabase/supabase-js";

export interface WorkspaceServiceError {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
}

export const workspaceService = {
  async fetchWorkspaces(): Promise<{
    data: DbWorkspace[] | null;
    error: PostgrestError | WorkspaceServiceError | null;
  }> {
    const { data, error } = await supabase
      .from("workspaces")
      .select("*")
      .order("updated_at", { ascending: false });

    return { data: data as DbWorkspace[] | null, error };
  },

  async createWorkspace(
    name: string,
    content: string,
    defaultTool: ToolType
  ): Promise<{
    data: DbWorkspace | null;
    error: PostgrestError | WorkspaceServiceError | null;
  }> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        data: null,
        error: {
          message: "User must be authenticated to create a workspace.",
          code: "UNAUTHENTICATED",
        },
      };
    }

    const { data, error } = await supabase
      .from("workspaces")
      .insert({
        name,
        content,
        default_tool: defaultTool,
        user_id: user.id,
      })
      .select()
      .single();

    return { data: data as DbWorkspace | null, error };
  },

  async updateWorkspace(
    id: string,
    updates: Partial<
      Omit<DbWorkspace, "id" | "user_id" | "created_at" | "updated_at">
    >
  ): Promise<{
    data: DbWorkspace | null;
    error: PostgrestError | WorkspaceServiceError | null;
  }> {
    const { data, error } = await supabase
      .from("workspaces")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    return { data: data as DbWorkspace | null, error };
  },

  async deleteWorkspace(
    id: string
  ): Promise<{ error: PostgrestError | WorkspaceServiceError | null }> {
    const { error } = await supabase.from("workspaces").delete().eq("id", id);

    return { error };
  },
};
