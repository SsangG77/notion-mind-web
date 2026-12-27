import type { Metadata } from "next";
import BlogArticle from "@/components/BlogArticle";
import { currentLang } from "@/lib/lang.server";
import { pageMeta } from "@/lib/seo";
import Ko from "@/content/docs/notion-relation-property.ko.mdx";
import En from "@/content/docs/notion-relation-property.en.mdx";

const PATH = "/blog/notion-relation-property";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await currentLang(), PATH);
}

export default function Page() {
  return <BlogArticle path={PATH} en={En} ko={Ko} />;
}
