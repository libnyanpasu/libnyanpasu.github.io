import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { SITE_NAME, serializeJsonLd, socialCardUrl } from "./lib/seo";

// Adds per-page head tags to every docs page: a link to the page's Markdown twin for AI agents,
// and schema.org `TechArticle` data that tells search engines what the page is, which language
// it is in, and when it last changed.
export const onRequest = defineRouteMiddleware((context) => {
  const { site, url } = context;
  const route = context.locals.starlightRoute;
  const { entry, lang, lastUpdated } = route;

  // The 404 page and splash landing pages are not articles.
  if (!site || entry.id === "404" || entry.data.template === "splash") return;

  const article = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: entry.data.title,
    description: entry.data.description,
    url: new URL(url.pathname, site).href,
    inLanguage: lang,
    image: socialCardUrl(site).href,
    dateModified: lastUpdated?.toISOString(),
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: new URL("/", site).href },
  };

  route.head.push({
    tag: "link",
    attrs: {
      rel: "alternate",
      type: "text/markdown",
      href: new URL(`/${entry.id}.md`, site).href,
      title: "Markdown version for AI agents",
    },
  });
  route.head.push({
    tag: "script",
    attrs: { type: "application/ld+json" },
    content: serializeJsonLd(article),
  });
});
