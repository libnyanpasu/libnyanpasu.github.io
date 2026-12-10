// Preload hook for Node scripts that import workspace sources under vendor/.
// Node's built-in type stripping rejects TypeScript-only runtime syntax (e.g. `enum`) there,
// so those files are compiled with esbuild instead. `@material/material-color-utilities` ships
// extensionless ESM imports, which Node does not resolve on its own, so they get `.js` appended.
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (
        error?.code !== "ERR_MODULE_NOT_FOUND" ||
        !specifier.startsWith(".") ||
        !context.parentURL?.includes("/@material/material-color-utilities/")
      ) {
        throw error;
      }
      return nextResolve(`${specifier}.js`, context);
    }
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.includes("/vendor/") && url.endsWith(".ts")) {
      const file = fileURLToPath(url);
      const { code } = transformSync(readFileSync(file, "utf8"), {
        loader: "ts",
        format: "esm",
        sourcefile: file,
      });
      return { format: "module", shortCircuit: true, source: code };
    }
    return nextLoad(url, context);
  },
});
