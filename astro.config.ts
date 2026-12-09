import { defineConfig } from "astro/config";
import type { AstroUserConfig } from "astro";
import starlight from "@astrojs/starlight";
import react from "@astrojs/react";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import mermaid from "astro-mermaid";
import Icons from "unplugin-icons/vite";
import { sidebar } from "./src/config/sidebar";
import tailwindcss from "@tailwindcss/vite";

type AstroPluginOption = NonNullable<NonNullable<AstroUserConfig["vite"]>["plugins"]>[number];

export default defineConfig({
  site: "https://libnyanpasu.github.io",
  output: "static",
  redirects: {
    "/tutorial/install": "/getting-started/install/",
    "/zh-cn/tutorial/install": "/zh-cn/getting-started/install/",
    "/tutorial/first-connection": "/getting-started/first-connection/",
    "/zh-cn/tutorial/first-connection": "/zh-cn/getting-started/first-connection/",
    "/tutorial/profiles-and-subscriptions": "/features/profiles-and-subscriptions/",
    "/zh-cn/tutorial/profiles-and-subscriptions": "/zh-cn/features/profiles-and-subscriptions/",
    "/tutorial/system-proxy-tun": "/networking/system-proxy-tun/",
    "/zh-cn/tutorial/system-proxy-tun": "/zh-cn/networking/system-proxy-tun/",
    "/tutorial/proxy-chain": "/features/proxy-chain/",
    "/zh-cn/tutorial/proxy-chain": "/zh-cn/features/proxy-chain/",
    "/tutorial/chains/dns": "/features/chains/dns/",
    "/zh-cn/tutorial/chains/dns": "/zh-cn/features/chains/dns/",
    "/tutorial/chains/loyalsoldier-rules": "/features/chains/loyalsoldier-rules/",
    "/zh-cn/tutorial/chains/loyalsoldier-rules": "/zh-cn/features/chains/loyalsoldier-rules/",
    "/tutorial/chains/mihomo-tailscale": "/features/chains/mihomo-tailscale/",
    "/zh-cn/tutorial/chains/mihomo-tailscale": "/zh-cn/features/chains/mihomo-tailscale/",
    "/tutorial/chains/proxy-group-icons": "/features/chains/proxy-group-icons/",
    "/zh-cn/tutorial/chains/proxy-group-icons": "/zh-cn/features/chains/proxy-group-icons/",
    "/tutorial/dashboard-and-traffic": "/features/connections-rules-traffic/",
    "/zh-cn/tutorial/dashboard-and-traffic": "/zh-cn/features/connections-rules-traffic/",
    "/tutorial/troubleshooting": "/troubleshooting/symptom-guide/",
    "/zh-cn/tutorial/troubleshooting": "/zh-cn/troubleshooting/symptom-guide/",
    "/tutorial/cores-and-compatibility": "/networking/cores-and-runtime/",
    "/zh-cn/tutorial/cores-and-compatibility": "/zh-cn/networking/cores-and-runtime/",
    "/tutorial/custom-css": "/integrations/theme-and-css/",
    "/zh-cn/tutorial/custom-css": "/zh-cn/integrations/theme-and-css/",
    "/tutorial/pipeline-and-debugging": "/features/pipeline-and-debugging/",
    "/zh-cn/tutorial/pipeline-and-debugging": "/zh-cn/features/pipeline-and-debugging/",
    "/tutorial/transform-engines": "/features/transform-engines/",
    "/zh-cn/tutorial/transform-engines": "/zh-cn/features/transform-engines/",
    "/tutorial/chains/custom-routing": "/features/chains/custom-routing/",
    "/zh-cn/tutorial/chains/custom-routing": "/zh-cn/features/chains/custom-routing/",
    "/tutorial/chains/dialer-proxy-chain": "/features/chains/dialer-proxy-chain/",
    "/zh-cn/tutorial/chains/dialer-proxy-chain": "/zh-cn/features/chains/dialer-proxy-chain/",
    "/tutorial/chains/multi-sub-prefix": "/features/chains/multi-sub-prefix/",
    "/zh-cn/tutorial/chains/multi-sub-prefix": "/zh-cn/features/chains/multi-sub-prefix/",
    "/tutorial/chains/node-filter-and-groups": "/features/chains/node-filter-and-groups/",
    "/zh-cn/tutorial/chains/node-filter-and-groups":
      "/zh-cn/features/chains/node-filter-and-groups/",
    "/others/faq": "/troubleshooting/faq/",
    "/zh-cn/others/faq": "/zh-cn/troubleshooting/faq/",
    "/others/field": "/networking/field-reference/",
    "/zh-cn/others/field": "/zh-cn/networking/field-reference/",
    "/others/issues": "/troubleshooting/issues/",
    "/zh-cn/others/issues": "/zh-cn/troubleshooting/issues/",
    "/others/how-to-ask": "/troubleshooting/how-to-ask/",
    "/zh-cn/others/how-to-ask": "/zh-cn/troubleshooting/how-to-ask/",
  },
  integrations: [
    mermaid(),
    starlight({
      title: "Clash Nyanpasu",
      favicon: "/favicon.ico",
      logo: {
        src: "./src/assets/logo.png",
        alt: "Clash Nyanpasu",
      },
      social: [
        {
          icon: "telegram",
          label: "Telegram",
          href: "https://t.me/keikolog",
        },
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/libnyanpasu",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/libnyanpasu/libnyanpasu.github.io/edit/main/",
      },
      customCss: ["./src/styles/tailwind.css", "./src/styles/starlight-m3e.css"],
      defaultLocale: "root",
      locales: {
        root: {
          label: "English",
          lang: "en",
        },
        "zh-cn": {
          label: "简体中文",
          lang: "zh-CN",
        },
      },
      sidebar,
      components: {
        Head: "./src/components/overrides/head.astro",
        Header: "./src/components/overrides/header.astro",
        Sidebar: "./src/components/overrides/sidebar.astro",
        TableOfContents: "./src/components/overrides/table-of-contents.astro",
        Pagination: "./src/components/overrides/pagination.astro",
      },
      lastUpdated: true,
      credits: true,
    }),
    react(),
  ],
  markdown: {
    shikiConfig: { theme: "github-dark" },
  },
  vite: {
    resolve: {
      alias: {
        "@/*": "./src/*",
      },
      dedupe: ["react", "react-dom"],
    },
    plugins: [
      tailwindcss(),
      Icons({
        compiler: "jsx",
      }) as AstroPluginOption,
      {
        name: "nyanpasu-ui-ssr-compat",
        transform(code: string, id: string) {
          if (id.endsWith("frontend/hooks/src/index.ts")) {
            return code.replace(
              "useSyncExternalStore(subscribeBreakpoint, getBreakpoint)",
              "useSyncExternalStore(subscribeBreakpoint, getBreakpoint, () => 'lg')",
            );
          }
          if (id.endsWith("frontend/ui/src/drawer.tsx")) {
            return code.replace(
              "window.innerHeight",
              "(typeof window !== 'undefined' ? window.innerHeight : 800)",
            );
          }
          return null;
        },
      } as AstroPluginOption,
      paraglideVitePlugin({
        project: "./project.inlang",
        outdir: "./src/paraglide",
        strategy: ["url", "baseLocale"],
        urlPatterns: [
          {
            pattern: "/:path(.*)?",
            localized: [
              ["zh-cn", "/zh-cn/:path(.*)?"],
              ["en", "/:path(.*)?"],
            ],
          },
        ],
        emitPrettierIgnore: false,
        includeEslintDisableComment: false,
      }) as AstroPluginOption,
    ],
  },
});
