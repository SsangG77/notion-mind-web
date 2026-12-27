import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/ogCard";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Guide — Notion-mind";

export default function OpengraphImage() {
  return ogCard({ title: "Notion-mind guide", subtitle: "Read, drag and filter your Notion graph" });
}
