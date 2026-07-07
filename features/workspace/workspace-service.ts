import { DbWorkspace, ToolType } from "./workspace-types";
import { PostgrestError } from "@supabase/supabase-js";

export interface WorkspaceServiceError {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
}

const LOCAL_STORAGE_KEY = "shabdora_guest_workspaces";

function getLocalWorkspaces(): DbWorkspace[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    const defaultWorkspace: DbWorkspace = {
      id: "default-workspace",
      name: "Welcome to Shabdora",
      content: "Welcome to Shabdora! This is a premium writing workspace. Write or paste your text here, then choose a tool from the sidebar or click 'Quick Actions' to rewrite, humanize, improve grammar, or summarize your text.",
      default_tool: "humanize",
      user_id: "guest-user-id",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([defaultWorkspace]));
    return [defaultWorkspace];
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return [];
  }
}

function saveLocalWorkspaces(workspaces: DbWorkspace[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(workspaces));
}

export const workspaceService = {
  async fetchWorkspaces(): Promise<{
    data: DbWorkspace[] | null;
    error: PostgrestError | WorkspaceServiceError | null;
  }> {
    try {
      const data = getLocalWorkspaces();
      return { data, error: null };
    } catch (err: any) {
      return {
        data: null,
        error: { message: err.message || "Failed to load local workspaces." }
      };
    }
  },

  async createWorkspace(
    name: string,
    content: string,
    defaultTool: ToolType
  ): Promise<{
    data: DbWorkspace | null;
    error: PostgrestError | WorkspaceServiceError | null;
  }> {
    try {
      const workspaces = getLocalWorkspaces();
      const newWorkspace: DbWorkspace = {
        id: `ws-${Math.random().toString(36).substring(2, 9)}`,
        name,
        content,
        default_tool: defaultTool,
        user_id: "guest-user-id",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      workspaces.unshift(newWorkspace);
      saveLocalWorkspaces(workspaces);
      return { data: newWorkspace, error: null };
    } catch (err: any) {
      return {
        data: null,
        error: { message: err.message || "Failed to create workspace." }
      };
    }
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
    try {
      const workspaces = getLocalWorkspaces();
      const index = workspaces.findIndex((w) => w.id === id);
      if (index === -1) {
        return {
          data: null,
          error: { message: "Workspace not found." }
        };
      }
      const updated = {
        ...workspaces[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      workspaces[index] = updated;
      saveLocalWorkspaces(workspaces);
      return { data: updated, error: null };
    } catch (err: any) {
      return {
        data: null,
        error: { message: err.message || "Failed to update workspace." }
      };
    }
  },

  async deleteWorkspace(
    id: string
  ): Promise<{ error: PostgrestError | WorkspaceServiceError | null }> {
    try {
      const workspaces = getLocalWorkspaces();
      const filtered = workspaces.filter((w) => w.id !== id);
      saveLocalWorkspaces(filtered);
      return { error: null };
    } catch (err: any) {
      return {
        error: { message: err.message || "Failed to delete workspace." }
      };
    }
  },
};
