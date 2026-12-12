// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// La scène se construit à part : SvelteKit n'envoie aucun script
// (`csr = false`), l'Accueil charge la 3D et les fiches de la barre
// d'avancement, la Démo son parcours (des composants Svelte).
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [svelte()],
  publicDir: false,
  base: "./",
  build: {
    outDir: "static/scene",
    emptyOutDir: true,
    modulePreload: false,
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      input: { amorce: "src/scene/amorce.ts", fiche: "src/scene/fiche.ts", demo: "src/scene/demo.ts" },
      output: { entryFileNames: "[name].js", chunkFileNames: "[name]-[hash].js" },
    },
  },
});
