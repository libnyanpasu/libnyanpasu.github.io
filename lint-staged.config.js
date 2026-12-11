const oxfmt =
  "oxfmt --ignore-path .gitignore --ignore-path .oxfmtignore --no-error-on-unmatched-pattern --write";
const oxlint =
  "oxlint --ignore-path .gitignore --ignore-pattern '.astro/**' --ignore-pattern 'vendor/**' --no-error-on-unmatched-pattern";

export default {
  "**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs,astro}": [oxfmt, oxlint],
  "!(**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs,astro})": oxfmt,
};
