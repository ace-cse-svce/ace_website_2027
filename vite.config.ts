import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { readFileSync } from "fs";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { upcomingEvents } from "./src/data/events";

/** Which page each address opens. First match wins; an unknown address simply gets no head start. */
const PAGES = [
  ["^/$", "Home"],
  ["^/about", "About"],
  ["^/teams", "Teams"],
  ["^/events/completed/", "CompletedEventDetail"],
  ["^/events/interrupt/", "InterruptHub"],
  ["^/events/?$", "Events"],
  ["^/gallery", "Gallery"],
  ["^/join", "Join"],
];

/** The photo a page opens with, read from the same places the page reads it. */
const openingPhoto = (page: string): string | undefined => {
  if (page === "Gallery") return readFileSync("src/pages/Gallery.tsx", "utf8").match(/src: "([^"]+)"/)?.[1];
  if (page !== "Events") return;
  const archive: { events: { name: string; image?: string }[] } = JSON.parse(readFileSync("src/data/completed/2024-25.json", "utf8"));
  return upcomingEvents()[0]?.image ?? archive.events.find((e) => e.name === "Interrupt'25")?.image;
};

/**
 * Lets the browser fetch the page's own script together with the main one, instead of only after it has run.
 * On phones the opening photo comes along too (the 480 and 960 px copies, chosen as in SmartImage).
 */
const preloadPage = (): Plugin => ({
  name: "preload-page",
  transformIndexHtml: {
    order: "post",
    handler(_, { bundle }) {
      if (!bundle) return;
      const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
      const files = (page: string) => {
        const found = new Set<string>();
        const add = (name: string) => {
          const chunk = chunks.find((c) => c.fileName === name);
          if (!chunk || chunk.isEntry || found.has(name)) return;
          found.add(name);
          chunk.viteMetadata?.importedCss.forEach((css) => found.add(css));
          chunk.imports.forEach(add);
        };
        add(chunks.find((c) => c.facadeModuleId?.endsWith(`/src/pages/${page}.tsx`))!.fileName);
        return [...found];
      };
      const map = JSON.stringify(PAGES.map(([address, page]) => [address, files(page), openingPhoto(page) ?? ""]));
      return [{
        tag: "script",
        injectTo: "head",
        children: `
for (const [address, files, photo] of ${map}) {
  if (!new RegExp(address).test(location.pathname)) continue;
  const add = (props) => document.head.append(Object.assign(document.createElement("link"), props));
  for (const f of files) add(/css$/.test(f) ? { rel: "preload", as: "style", crossOrigin: "", href: "/" + f } : { rel: "modulepreload", crossOrigin: "", href: "/" + f });
  if (photo && innerWidth <= 440) {
    const small = (w) => encodeURI("/small" + photo + "." + w + ".webp");
    add({ rel: "preload", as: "image", fetchPriority: "high", imageSizes: "72vw", imageSrcset: small(480) + " 480w, " + small(960) + " 960w" });
  }
  break;
}`,
      }];
    },
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), preloadPage(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
