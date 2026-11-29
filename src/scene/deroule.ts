// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le déroulé de la scène : chaque mouvement suit la position dans la page,
// dans les deux sens, avec des paliers immobiles pour lire. Les nombres
// sont des parts de la course, de 0 à 1.
export type Intervalle = readonly [number, number];

/** Le déclic : le désordre s'arrête de peser. */
export const DECLIC: Intervalle = [0.375, 0.4];
/** Les outils quittent le sol et s'alignent en l'air, puis on les lit. */
export const ETAGERE: Intervalle = [0.4, 0.5];
/** Ils se mettent en file à côté du suivi. */
export const FILE: Intervalle = [0.535, 0.585];
/** Le cadre du suivi arrive. */
export const SUIVI: Intervalle = [0.55, 0.605];
/** La famille de rang `i` entre dans le suivi, à son tour. */
export const entree = (i: number): Intervalle => [0.6 + i * 0.055, 0.65 + i * 0.055];
export const FIN = 0.87;
/** Les offres qui lui tombent dessus : leur chute se joue dans le temps. */
export const CHUTES = [0.1, 0.2, 0.3] as const;

/** Les textes qui se relaient, avec la part de course où ils se lisent. */
export const TEXTES = {
  accueil: [0, 0.17],
  dispersion: [0.18, 0.39],
  rangement: [0.4, 0.865],
  suivi: [0.88, 1.01],
} as const satisfies Record<string, Intervalle>;

export type Texte = keyof typeof TEXTES;
