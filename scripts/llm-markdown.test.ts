import assert from "node:assert/strict";
import test from "node:test";
import { absolutizeLinks, mdxToMarkdown } from "../src/lib/llm-markdown.ts";

const pageUrl = "https://nyanpasu.org/features/proxy-chain/";
const convert = (source: string) => mdxToMarkdown(source, { pageUrl });

test("drops imports, MDX comments and splash-only components", () => {
  const output = convert(
    [
      'import { Aside, Badge } from "@astrojs/starlight/components";',
      "import {",
      "  Steps,",
      '} from "@astrojs/starlight/components";',
      "",
      "{/* thanks for the template */}",
      "{/* a multi-line",
      "comment */}",
      "",
      "<Steps>",
      "",
      "1. First",
      "2. Second",
      "",
      "</Steps>",
    ].join("\n"),
  );
  assert.equal(output, "1. First\n2. Second\n");
});

test("turns Aside components and directives into blockquotes", () => {
  const output = convert(
    [
      '<Aside type="tip" title="Daily setup">',
      "  Keep **TUN** off.",
      "",
      "  Second paragraph.",
      "</Aside>",
      "",
      ":::note[Architecture names]",
      "x64 means Intel.",
      ":::",
    ].join("\n"),
  );
  assert.equal(
    output,
    [
      "> **Tip: Daily setup**",
      ">",
      "> Keep **TUN** off.",
      ">",
      "> Second paragraph.",
      "",
      "> **Note: Architecture names**",
      ">",
      "> x64 means Intel.",
      "",
    ].join("\n"),
  );
});

test("keeps code indentation inside an Aside", () => {
  const output = convert(
    ['<Aside type="caution">', "  ```yaml", "  a:", "    b: 1", "  ```", "</Aside>"].join("\n"),
  );
  assert.equal(output, "> **Caution**\n>\n> ```yaml\n> a:\n>   b: 1\n> ```\n");
});

test("renders tabs as labelled sections and badges as plain text", () => {
  const output = convert(
    [
      "<Tabs>",
      '  <TabItem label="Windows CMD">',
      "",
      'Run it. <Badge text="x64" variant="tip" />',
      "",
      "  </TabItem>",
      '  <TabItem label="macOS">',
      "",
      "Run it there.",
      "",
      "  </TabItem>",
      "</Tabs>",
    ].join("\n"),
  );
  assert.equal(output, "**Windows CMD**\n\nRun it. (x64)\n\n**macOS**\n\nRun it there.\n");
});

test("renders LinkCard grids, including multi-line tags, as link lists", () => {
  const output = convert(
    [
      "<CardGrid>",
      "  <LinkCard",
      '    title="Pipeline"',
      '    href="../pipeline-and-debugging/"',
      '    description="Debug builds -> with Inspect."',
      "  />",
      '  <LinkCard title="Install" href="/getting-started/install/" />',
      "</CardGrid>",
    ].join("\n"),
  );
  assert.equal(
    output,
    [
      "- [Pipeline](https://nyanpasu.org/features/pipeline-and-debugging/): Debug builds -> with Inspect.",
      "- [Install](https://nyanpasu.org/getting-started/install/)",
      "",
    ].join("\n"),
  );
});

test("leaves fenced code untouched, including JSX-looking text", () => {
  const source = [
    "```tsx",
    'import { Aside } from "x";',
    '<Aside type="tip">keep me</Aside>',
    "[a](../b)",
    "```",
  ].join("\n");
  assert.equal(convert(source), `${source}\n`);
});

test("expands ChainExamplePage through the callback", () => {
  const output = mdxToMarkdown('<ChainExamplePage dir="chains/dns" lang="zh-cn" />', {
    pageUrl,
    expandChainExample: (dir, lang) => `readme for ${dir} (${lang})`,
  });
  assert.equal(output, "readme for chains/dns (zh-cn)\n");
});

test("resolves relative links against the rendered page, not the .md file", () => {
  assert.equal(
    absolutizeLinks("See [a](../transform-engines/#scoped) and [b](/download/).", pageUrl),
    "See [a](https://nyanpasu.org/features/transform-engines/#scoped) and [b](https://nyanpasu.org/download/).",
  );
  assert.equal(
    absolutizeLinks("[top](#intro)", pageUrl),
    "[top](https://nyanpasu.org/features/proxy-chain/#intro)",
  );
});

test("keeps external links, inline code and non-ASCII anchors readable", () => {
  assert.equal(
    absolutizeLinks("[x](https://example.com/a_(b)) `[y](../z)`", pageUrl),
    "[x](https://example.com/a_(b)) `[y](../z)`",
  );
  assert.equal(
    absolutizeLinks("[组合](../profiles/#使用组合配置)", pageUrl),
    "[组合](https://nyanpasu.org/features/profiles/#使用组合配置)",
  );
});
