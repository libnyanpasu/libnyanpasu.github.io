import type { APIRoute, GetStaticPaths } from "astro";
import { getDocPages, type DocPage } from "@/lib/llm-docs";

// `/features/proxy-chain.md` is the plain-Markdown twin of `/features/proxy-chain/`.
export const getStaticPaths = (async () => {
  const pages = await getDocPages();
  return pages.map((page) => ({ params: { slug: page.id }, props: { page } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response((props as { page: DocPage }).page.markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
