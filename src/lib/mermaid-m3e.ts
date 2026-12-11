/**
 * Mermaid flowcharts drawn in the Material 3 Expressive language of the desktop
 * client's profile inspect graph: tonal rounded nodes with no outline, rounded
 * elbows on the edges, pill labels, and stage bands for subgraphs.
 *
 * Colour comes from the `@nyanpasu/theme` CSS variables through `themeCSS`, so a
 * light/dark switch repaints a rendered diagram without rendering it again. The
 * `base` theme underneath is only a fallback for what the stylesheet leaves out.
 */
export const mermaidM3e = {
  theme: "base",
  // Colours follow the CSS variables, so `data-theme` needs no re-render.
  autoTheme: false,
  mermaidConfig: {
    // The "neo" look adds outlines and shadows that the tonal style does not use.
    look: "classic",
    fontFamily: "var(--font-sans)",
    flowchart: {
      curve: "rounded",
      htmlLabels: true,
      padding: 10,
      nodeSpacing: 20,
      rankSpacing: 48,
      useMaxWidth: true,
      wrappingWidth: 200,
    },
    themeCSS: /* css */ `
      .label, .nodeLabel, .edgeLabel, .cluster-label, text {
        font-family: var(--font-sans);
      }

      /* Nodes: surface-container-high with no outline, like an idle step. */
      .node rect,
      .node polygon,
      .node path,
      .node circle,
      .node ellipse {
        fill: var(--color-surface-container-high);
        stroke: none;
      }
      .node rect { rx: var(--radius-medium); ry: var(--radius-medium); }
      .node .label, .node .nodeLabel, .node .nodeLabel p {
        color: var(--color-on-surface);
        fill: var(--color-on-surface);
        font-size: 14px;
        font-weight: 500;
        line-height: 1.4;
      }

      /* Decisions: the primary container, corners rounded by a round-joined stroke. */
      .node.decision polygon,
      .node polygon.label-container {
        fill: var(--color-primary-container);
        stroke: var(--color-primary-container);
        stroke-width: 8px;
        stroke-linejoin: round;
      }
      .node.decision .label, .node.decision .nodeLabel, .node.decision .nodeLabel p,
      .node polygon.label-container ~ .label .nodeLabel,
      .node polygon.label-container ~ .label .nodeLabel p {
        color: var(--color-on-primary-container);
        fill: var(--color-on-primary-container);
      }

      /* Edges: the idle edge of the inspect graph, 2px with rounded elbows. */
      .flowchart-link, .edge-pattern-solid {
        stroke: var(--color-outline);
        stroke-width: 2px;
        fill: none;
      }
      .marker, .arrowMarkerPath, .marker path {
        fill: var(--color-outline);
        stroke: var(--color-outline);
      }

      /* Edge labels: a pill in the secondary container. */
      .edgeLabel, .edgeLabel p, .edgeLabel span {
        background-color: transparent;
        color: var(--color-on-secondary-container);
      }
      .edgeLabel rect { fill: transparent; opacity: 1; }
      .labelBkg {
        background-color: var(--color-secondary-container);
        border-radius: 9999px;
        padding: 2px 10px;
      }
      .edgeLabel p, .edgeLabel .nodeLabel {
        color: var(--color-on-secondary-container);
        font-size: 12px;
        font-weight: 600;
        line-height: 1.5;
        margin: 0;
      }

      /* Subgraphs: a stage band, as in the inspect graph. */
      .cluster rect {
        fill: var(--m3e-diagram-band);
        stroke: none;
        rx: var(--radius-extra-large);
        ry: var(--radius-extra-large);
      }
      .cluster-label, .cluster-label .nodeLabel, .cluster-label p {
        color: var(--color-on-surface-variant);
        fill: var(--color-on-surface-variant);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
      }
    `,
  },
} as const;
