import type { Metadata } from "next";
import BlogArticle from "@/components/BlogArticle";
import { currentLang } from "@/lib/lang.server";
import { pageMeta } from "@/lib/seo";
import Ko from "@/content/docs/notion-vs-obsidian-graph-view.ko.mdx";
import En from "@/content/docs/notion-vs-obsidian-graph-view.en.mdx";

const PATH = "/blog/notion-vs-obsidian-graph-view";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await currentLang(), PATH);
}

export default function Page() {
  return <BlogArticle path={PATH} en={En} ko={Ko} />;
}
