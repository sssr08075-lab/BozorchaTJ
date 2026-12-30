import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "BOZORCHA TJ — Бозорча",
    short_name: "Бозорча",
    description: "Маркетплейси Тоҷикистон — харид ва фурӯш дар як ҷой.",
    lang: "tg",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#f3f7f3",
    theme_color: "#075b2c",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable",
      },
    ],
    categories: ["shopping", "business"],
  };
}
