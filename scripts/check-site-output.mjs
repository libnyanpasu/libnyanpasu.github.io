// Checks a finished build (`dist/`) for the search-engine and AI-agent problems this site has had:
//
//   node scripts/check-site-output.mjs [dist]
//
// - every page is canonical to the production host and describes itself;
// - no page links to a redirect stub (a `noindex` page), a missing page, a missing `#anchor`,
//   or a directory URL without its trailing slash (GitHub Pages answers those with a 301);
// - robots.txt, the sitemap, llms.txt and the Markdown twins of the docs pages are consistent.
//
// Run `pnpm exec astro build` first. Exits with 1 and lists the problems when any check fails.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

const dist = process.argv[2] ?? "dist";
const siteMatch = readFileSync("astro.config.ts", "utf8").match(/const site = "([^"]+)"/);
if (!siteMatch) throw new Error('Could not find `const site = "..."` in astro.config.ts');
const site = new URL(siteMatch[1]);

// Build output that is not a page of the site: assets, search index, README captures, and the
// `zh-CN` copy that `restore-case-sensitive-routes.mjs` makes for legacy URLs.
const SKIPPED_DIRECTORIES = new Set(["_astro", "pagefind", "readme", "zh-CN"]);

const problems = new Map();
const report = (category, message) => {
  if (!problems.has(category)) problems.set(category, []);
  problems.get(category).push(message);
};

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return SKIPPED_DIRECTORIES.has(entry.name) ? [] : walk(join(directory, entry.name));
    }
    return join(directory, entry.name);
  });
}

const urlOf = (file) => {
  const path = relative(dist, file)
    .split(sep)
    .join("/")
    .replace(/index\.html$/, "");
  return new URL(`/${path}`, site).href;
};

const pages = new Map();
for (const file of walk(dist).filter((name) => name.endsWith(".html"))) {
  pages.set(urlOf(file), readFileSync(file, "utf8"));
}
const isRedirectStub = (html) => html.slice(0, 1000).includes('http-equiv="refresh"');
const stubs = new Set([...pages].filter(([, html]) => isRedirectStub(html)).map(([url]) => url));
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const decode = (value) => value.replaceAll("&amp;", "&");

// --- pages ---
for (const [url, html] of pages) {
  if (stubs.has(url) || url.endsWith("/404.html")) continue;
  const path = new URL(url).pathname;

  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
  if (canonicals.length !== 1 || canonicals[0] !== url) {
    report("canonical", `${path}: expected ${url}, found ${canonicals.join(", ") || "none"}`);
  }

  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!description?.trim()) report("description", `${path}: missing meta description`);

  for (const [, rawHref] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    const href = decode(rawHref);
    if (/^(mailto:|tel:|javascript:|#)/.test(href) || href === "") continue;

    let target;
    try {
      target = new URL(href, url);
    } catch {
      continue;
    }
    if (target.host !== site.host) continue;

    const withSlash = new URL(target.pathname.replace(/\/?$/, "/"), site).href;
    const exactPage = pages.has(target.origin + target.pathname);
    const slashPage = pages.has(withSlash);
    const file = join(dist, decodeURIComponent(target.pathname));
    const isFile = !target.pathname.endsWith("/") && existsSync(file) && !slashPage;

    if (!exactPage && !slashPage && !isFile) {
      report("link to a missing page", `${path} -> ${href}`);
      continue;
    }
    if (!exactPage && slashPage) {
      report("link without trailing slash", `${path} -> ${href}`);
    }
    const targetUrl = exactPage ? target.origin + target.pathname : withSlash;
    if (stubs.has(targetUrl)) {
      report("link to a redirect stub", `${path} -> ${href}`);
    } else if (target.hash && pages.has(targetUrl)) {
      if (!ids(pages.get(targetUrl)).has(decodeURIComponent(target.hash.slice(1)))) {
        report("link to a missing anchor", `${path} -> ${href}`);
      }
    }
  }

  const markdown = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]*)"/)?.[1];
  if (markdown && !existsSync(join(dist, new URL(markdown).pathname))) {
    report("markdown twin", `${path}: ${markdown} was not built`);
  }
}

// --- robots.txt ---
const robotsFile = join(dist, "robots.txt");
const robots = existsSync(robotsFile) ? readFileSync(robotsFile, "utf8") : "";
if (!robots.includes(`Sitemap: ${new URL("/sitemap-index.xml", site).href}`)) {
  report("robots.txt", "missing, or does not point at the sitemap index");
}
if (/^\s*Disallow:\s*\S/m.test(robots)) {
  report("robots.txt", "disallows a path: crawlers must see the noindex redirect stubs");
}

// --- sitemap ---
const sitemapFile = join(dist, "sitemap-0.xml");
if (!existsSync(sitemapFile)) {
  report("sitemap", "sitemap-0.xml was not built");
} else {
  for (const [, loc] of readFileSync(sitemapFile, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (new URL(loc).host !== site.host) report("sitemap", `${loc} is not on ${site.host}`);
    else if (stubs.has(loc)) report("sitemap", `${loc} is a redirect stub`);
    else if (!pages.has(loc)) report("sitemap", `${loc} does not exist`);
  }
}

// --- llms.txt ---
const llmsFile = join(dist, "llms.txt");
if (!existsSync(llmsFile)) {
  report("llms.txt", "was not built");
} else {
  const llms = readFileSync(llmsFile, "utf8");
  for (const [, link] of llms.matchAll(/\]\((https:\/\/[^)]+)\)/g)) {
    const url = new URL(link);
    if (url.host === site.host && !existsSync(join(dist, url.pathname)) && !pages.has(link)) {
      report("llms.txt", `${link} was not built`);
    }
  }
}
for (const file of ["llms-full.txt", "zh-cn/llms-full.txt"]) {
  if (!existsSync(join(dist, file))) report("llms.txt", `${file} was not built`);
}

// --- result ---
if (problems.size === 0) {
  console.log(
    `Checked ${pages.size - stubs.size} pages and ${stubs.size} redirect stubs: all good.`,
  );
} else {
  for (const [category, messages] of problems) {
    console.error(`\n${category} (${messages.length})`);
    for (const message of [...new Set(messages)].slice(0, 15)) console.error(`  ${message}`);
    if (messages.length > 15) console.error(`  ... and ${messages.length - 15} more`);
  }
  process.exitCode = 1;
}
