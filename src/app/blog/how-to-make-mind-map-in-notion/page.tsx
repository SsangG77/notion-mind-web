import type { Metadata } from "next";
import BlogArticle from "@/components/BlogArticle";
import { currentLang } from "@/lib/lang.server";
import { pageMeta } from "@/lib/seo";
import Ko from "@/content/docs/how-to-make-mind-map-in-notion.ko.mdx";
import En from "@/content/docs/how-to-make-mind-map-in-notion.en.mdx";

const PATH = "/blog/how-to-make-mind-map-in-notion";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await currentLang(), PATH);
}

export default function Page() {
  return <BlogArticle path={PATH} en={En} ko={Ko} />;
}
