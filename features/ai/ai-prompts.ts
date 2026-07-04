import { ToolType } from "./ai-types";

export const AI_PROMPTS: Record<ToolType, string> = {
  humanize: "Rewrite the provided text to make it sound more natural, human-written, and engaging, while preserving its original meaning, structure, and message. Avoid clichés, robotic vocabulary, and obvious AI structures. Return ONLY the rewritten text, with no introductory, conversational, or concluding remarks.",
  
  rewrite: "Rewrite the provided text to improve its clarity, flow, and overall quality, while preserving the original meaning. Return ONLY the rewritten text, with no introductory, conversational, or concluding remarks.",
  
  grammar: "Correct all grammatical, spelling, punctuation, and stylistic errors in the provided text. Keep the original tone and vocabulary unless they are grammatically incorrect. Return ONLY the corrected text, with no introductory, conversational, or concluding remarks.",
  
  summarize: "Summarize the provided text clearly and concisely, focusing on the key points and essential takeaways. Return ONLY the summary, with no introductory, conversational, or concluding remarks."
};
