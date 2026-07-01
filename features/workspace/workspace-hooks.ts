import { useContext } from "react";
import { WorkspaceContext } from "./workspace-context";
import { WorkspaceContextType } from "./workspace-types";

export function useWorkspace(): WorkspaceContextType {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}
