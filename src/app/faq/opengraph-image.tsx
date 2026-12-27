import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/ogCard";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Common questions — Notion-mind";

export default function OpengraphImage() {
  return ogCard({ title: "Common questions", subtitle: "Notion-mind" });
}
