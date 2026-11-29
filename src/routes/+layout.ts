// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Tout le site est généré en HTML à la construction. SvelteKit n'envoie
// aucun script : seule la scène en 3D de l'Accueil en a un, construit à
// part (`vite.scene.config.ts`).
export const prerender = true;
export const csr = false;
export const trailingSlash = "always";
