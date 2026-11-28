// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Tout le site est généré en HTML à la construction. Il n'envoie aucun
// script au visiteur tant qu'aucune page n'en a besoin.
export const prerender = true;
export const csr = false;
export const trailingSlash = "always";
