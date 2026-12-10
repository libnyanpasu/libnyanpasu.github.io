import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { SITE_NAME, serializeJsonLd, socialCardUrl } from "./lib/seo";

// Adds schema.org `TechArticle` data to every docs page. Search engines read it to
// understand what the page is, which language it is in, and when it last changed.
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
    tag: "script",
    attrs: { type: "application/ld+json" },
    content: serializeJsonLd(article),
  });
});
