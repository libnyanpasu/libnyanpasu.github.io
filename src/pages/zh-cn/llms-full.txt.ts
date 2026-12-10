import type { APIRoute } from "astro";
import { getDocPages, renderLlmsFull } from "@/lib/llm-docs";

export const GET: APIRoute = async () =>
  new Response(renderLlmsFull(await getDocPages(), "zh-cn"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
