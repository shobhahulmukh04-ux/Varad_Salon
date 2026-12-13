import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";
import { readFileSync, readdirSync } from "node:fs";

const SITE = "https://varad-salon-w2hfv.surething.host";
const root = __dirname;

/** Build-time HTML partials: <!--@include name key=value--> and %SITE% substitution. */
function partials(): Plugin {
  const read = (n: string) => readFileSync(resolve(root, "src/partials", `${n}.html`), "utf8");
  return {
    name: "varad-partials",
    enforce: "pre",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const out = html.replace(/<!--@include\s+([\w-]+)((?:\s+[\w-]+=[\w-]+)*)\s*-->/g, (_m, name: string, attrs: string) => {
          let part = read(name);
          for (const [, k, v] of attrs.matchAll(/([\w-]+)=([\w-]+)/g)) part = part.replaceAll(`{{${k}}}`, v);
          return part;
        });
        // mark the active nav link
        return out.replaceAll("%SITE%", SITE);
      },
    },
  };
}

const pages = readdirSync(root).filter((f) => f.endsWith(".html"));
export default defineConfig({
  base: "./",
  plugins: [partials()],
  build: {
    target: "es2020",
    rollupOptions: {
      input: Object.fromEntries(pages.map((f) => [f.replace(".html", ""), resolve(root, f)])),
    },
  },
});
