import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/ogCard";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Which page links the Notion API gives you, and which it doesn't — Notion-mind";

export default function OpengraphImage() {
  return ogCard({ title: "Which page links the Notion API gives you", subtitle: "Notion-mind" });
}
