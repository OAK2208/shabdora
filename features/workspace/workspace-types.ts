export type ToolType = "humanize" | "rewrite" | "grammar" | "summarize";

export interface Document {
  id: string;
  title: string;
  content: string;
  defaultTool: ToolType;
  lastModified: string;
}

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "failed";

export interface WorkspaceContextType {
  currentTool: ToolType;
  currentWorkspaceId: string | null;
  activeTitle: string;
  editorContent: string;
  refinedContent: string;
  isProcessing: boolean;
  showDiff: boolean;
  saveStatus: SaveStatus;
  recentDocuments: Document[];
  activeView: "workspace" | "settings";
  loading: boolean;
  toasts: Toast[];
  setTool: (tool: ToolType) => void;
  setEditorContent: (content: string) => void;
  selectDocument: (id: string) => void;
  createWorkspace: (defaultTool?: ToolType) => Promise<void> | void;
  renameWorkspace: (id: string, newTitle: string) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
  processContent: () => void;
  acceptRefinedContent: () => void;
  discardRefinedContent: () => void;
  clearEditor: () => void;
  setActiveView: (view: "workspace" | "settings") => void;
  removeToast: (id: string) => void;
  showToast: (message: string, type: "success" | "error" | "info") => void;
  humanize: () => Promise<void>;
  rewrite: () => Promise<void>;
  grammar: () => Promise<void>;
  summarize: () => Promise<void>;
  forceSave: () => Promise<void>;
}

export interface DbProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbWorkspace {
  id: string;
  user_id: string;
  name: string;
  content: string;
  default_tool: ToolType;
  created_at: string;
  updated_at: string;
}
