import type { APIRoute } from "astro";

// Legacy URLs are redirect stubs marked `noindex`. They stay crawlable on purpose:
// a crawler blocked here would never see the redirect and keep the stale URL indexed.
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL("/sitemap-index.xml", site);
  const body = ["User-agent: *", "Allow: /", "", `Sitemap: ${sitemap}`, ""].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
