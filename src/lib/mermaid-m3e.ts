/**
 * Mermaid flowcharts drawn in the Material 3 Expressive language of the desktop
 * client's profile inspect graph: tonal rounded nodes with no outline, rounded
 * elbows on the edges, pill labels, and stage bands for subgraphs.
 *
 * Mermaid 13 dropped `themeCSS`, so this file only holds what the layout needs to
 * know. Colours and shapes live in `src/styles/starlight-m3e.css`, which styles the
 * inline SVG from the `@nyanpasu/theme` variables; a light/dark switch therefore
 * repaints a rendered diagram without rendering it again.
 */
export const mermaidM3e = {
  theme: "base",
  // Colours follow the CSS variables, so `data-theme` needs no re-render.
  autoTheme: false,
  mermaidConfig: {
    // The "neo" look adds outlines and shadows that the tonal style does not use.
    look: "classic",
    // Mermaid measures labels with these, so they must match what the stylesheet
    // renders. CSS variables cannot be measured; keep the families literal.
    fontFamily: "'Inter Variable', system-ui, sans-serif",
    fontSize: 14,
    themeVariables: {
      fontSize: "14px",
      fontWeight: 500,
    },
    flowchart: {
      curve: "rounded",
      padding: 10,
      nodeSpacing: 20,
      rankSpacing: 48,
      useMaxWidth: true,
      wrappingWidth: 200,
    },
  },
} as const;
