import type { APIRoute } from "astro";
import { getDocPages, renderLlmsIndex } from "@/lib/llm-docs";
import { m } from "@/paraglide/messages.js";

export const GET: APIRoute = async () =>
  new Response(
    renderLlmsIndex(await getDocPages(), m.home_meta_description(undefined, { locale: "en" })),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
