// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// La scène se construit à part : SvelteKit n'envoie aucun script
// (`csr = false`), et seul l'Accueil charge ceux-ci (la 3D, et les fiches de la barre d'avancement).
import { defineConfig } from "vite";

export default defineConfig({
  publicDir: false,
  base: "./",
  build: {
    outDir: "static/scene",
    emptyOutDir: true,
    modulePreload: false,
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      input: { amorce: "src/scene/amorce.ts", fiche: "src/scene/fiche.ts" },
      output: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" },
    },
  },
});
