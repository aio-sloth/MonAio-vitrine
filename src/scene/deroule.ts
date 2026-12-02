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

/** La course, en écrans : la 3D est raccourcie (#739). */
export const ECRANS = 5;
/** Le « ! » du déclic se joue sur une plage de défilement multipliée par ce facteur. */
export const POINT = 10;

/** Les distances de défilement de la course, mesurées sur la hauteur d'écran au chargement. */
export function course(ecran: number) {
  const base = ECRANS * ecran;
  const debut = DECLIC[0] * base;
  const plage = (DECLIC[1] - DECLIC[0]) * base;
  return { base, debut, plage, total: base + (POINT - 1) * plage };
}

/** La part de la course (0 à 1) que montre la scène à ce défilement. */
export function progressionA(y: number, ecran: number): number {
  const { base, debut, plage } = course(ecran);
  const enPlus = (POINT - 1) * plage;
  const p =
    y < debut ? y / base
    : y < debut + POINT * plage ? DECLIC[0] + (y - debut) / (POINT * base)
    : (y - enPlus) / base;
  return Math.min(1, Math.max(0, p));
}

/** Le défilement où la scène est à la part `p` : l'inverse de `progressionA`. */
export function positionDe(p: number, ecran: number): number {
  const { base, debut, plage } = course(ecran);
  if (p < DECLIC[0]) return p * base;
  if (p < DECLIC[1]) return debut + (p - DECLIC[0]) * POINT * base;
  return p * base + (POINT - 1) * plage;
}
