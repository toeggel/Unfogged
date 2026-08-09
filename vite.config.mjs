import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const ROUTES_DIRECTORY = fileURLToPath(new URL("./public/routes", import.meta.url));
const BUNDLED_GPX_FILES = readdirSync(ROUTES_DIRECTORY, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".gpx"))
  .map((entry) => `routes/${entry.name}`)
  .sort();

export default defineConfig(({ mode }) => ({
  base: mode === "android" ? "/" : "/Unfogged/",
  define: {
    __BUNDLED_GPX_FILES__: JSON.stringify(BUNDLED_GPX_FILES),
  },
  plugins: [react(), tailwindcss()],
}));
