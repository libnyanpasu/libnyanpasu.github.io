import { ScrollArea } from "@nyanpasu/ui";
import { useEffect, useLayoutEffect, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";

const WRAP_ATTR = "data-m3e-scroll";

/** Markdown tables and Expressive Code `<pre>` blocks: the only wide, scrollable prose content. */
const TARGETS = [
  ".sl-markdown-content table:not(.not-content table, .not-content)",
  ".sl-markdown-content .expressive-code pre",
].join(",");

/** Re-parents an existing, server-rendered node into a ScrollArea viewport (keeps its handlers). */
function DomScroll({ node, kind }: { node: HTMLElement; kind: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    hostRef.current?.appendChild(node);
  }, [node]);

  return (
    <ScrollArea scrollbars="horizontal" data-m3e-scroll-kind={kind}>
      <div ref={hostRef} data-slot="m3e-scroll-host" />
    </ScrollArea>
  );
}

/**
 * Renders nothing. After hydration it swaps the native horizontal scrollbars of
 * wide markdown tables and code blocks for the shared `ScrollArea`.
 */
export default function ScrollEnhancer() {
  useEffect(() => {
    const roots: Root[] = [];

    document.querySelectorAll<HTMLElement>(TARGETS).forEach((node) => {
      if (node.hasAttribute(WRAP_ATTR) || !node.parentElement) return;

      node.setAttribute(WRAP_ATTR, "");

      const mount = document.createElement("div");
      mount.setAttribute("data-slot", "m3e-scroll-mount");
      node.parentElement.insertBefore(mount, node);

      const root = createRoot(mount);
      roots.push(root);
      root.render(<DomScroll node={node} kind={node.tagName.toLowerCase()} />);
    });

    const dispose = () => {
      roots.splice(0).forEach((root) => root.unmount());
    };

    document.addEventListener("astro:before-swap", dispose, { once: true });

    return () => {
      document.removeEventListener("astro:before-swap", dispose);
      dispose();
    };
  }, []);

  return null;
}
