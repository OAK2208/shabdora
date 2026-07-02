import { DbWorkspace, Document } from "./workspace-types";

export function mapDbWorkspaceToDocument(dbWorkspace: DbWorkspace): Document {
  return {
    id: dbWorkspace.id,
    title: dbWorkspace.name,
    content: dbWorkspace.content,
    defaultTool: dbWorkspace.default_tool,
    lastModified: dbWorkspace.updated_at,
  };
}

export function mapDocumentToDbWorkspace(
  doc: Document,
  userId: string
): Omit<DbWorkspace, "created_at" | "updated_at"> {
  return {
    id: doc.id,
    user_id: userId,
    name: doc.title,
    content: doc.content,
    default_tool: doc.defaultTool,
  };
}
