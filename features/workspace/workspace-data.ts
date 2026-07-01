import { Document, ToolType } from "./workspace-types";

export const mockRecentDocuments: Document[] = [
  {
    id: "recent-1",
    title: "Introduction Draft",
    content: "Artificial intelligence has experienced monumental growth over the past decade. It is utilized in various domains such as healthcare, logistics, and finance. However, there are questions regarding the authenticity of AI-generated content. Many readers complain about the cold, repetitive nature of these drafts, which makes standard humanization pipelines highly valuable.",
    defaultTool: "humanize",
    lastModified: "10m ago",
  },
  {
    id: "recent-2",
    title: "Marketing Copy v2",
    content: "We are thrilled to launch Shabdora, the ultimate workspace for modern writers. Our tool makes rewriting simple, grammar checks instant, and humanization elegant. Try it today and feel the difference in your daily copywriting workflows.",
    defaultTool: "rewrite",
    lastModified: "2h ago",
  },
  {
    id: "recent-3",
    title: "Blog Post Summary",
    content: "This article summarizes the key points of the annual productivity report. It highlights how remote teams utilize collaborative spaces to optimize workflows and reduce communication lag by up to forty percent. Teams who utilize integrated wikis show faster onboarding and higher feature release rates.",
    defaultTool: "summarize",
    lastModified: "1d ago",
  },
];

export interface ToolMetadata {
  title: string;
  heroTitle: string;
  heroSubheading: string;
  editorPlaceholder: string;
}

export const toolMetadataMap: Record<ToolType, ToolMetadata> = {
  humanize: {
    title: "Humanize Text",
    heroTitle: "Refine your writing with Shabdora",
    heroSubheading: "Write naturally, improve clarity, and transform AI-generated text into authentic human writing.",
    editorPlaceholder: "Paste or start writing here to remove robotic AI phrasing and make it sound natural...",
  },
  rewrite: {
    title: "Rewrite Content",
    heroTitle: "Rephrase and polish your copy",
    heroSubheading: "Change sentence structure, adjust tone, and make your writing flow effortlessly.",
    editorPlaceholder: "Paste or start writing here to rephrase sentences, fix flow, or change tone...",
  },
  grammar: {
    title: "Grammar Check",
    heroTitle: "Polish spelling & formatting",
    heroSubheading: "Fix punctuation, correct spelling errors, and enhance structural clarity in seconds.",
    editorPlaceholder: "Paste or start writing here to check spelling, verify formatting, and clean up style...",
  },
  summarize: {
    title: "Summarize Document",
    heroTitle: "Condense articles instantly",
    heroSubheading: "Extract key themes and transform long-form paragraphs into clean, actionable bullet points.",
    editorPlaceholder: "Paste or start writing here to generate structured outlines and summaries...",
  },
};
