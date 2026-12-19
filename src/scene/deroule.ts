// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le déroulé de la scène : chaque mouvement suit la position dans la page,
// dans les deux sens, avec des paliers immobiles pour lire. Les nombres
// sont des parts de la course, de 0 à 1.
export type Intervalle = readonly [number, number];

/** La course, en écrans : la couronne l'allonge de 0,8 écran. */
export const ECRANS = 5.8;
/** Une position donnée en écrans, en part de la course. */
export const ecrans = (n: number) => n / ECRANS;
const de = (a: number, b: number): Intervalle => [ecrans(a), ecrans(b)];

/** Le déclic : le désordre s'arrête de peser. */
export const DECLIC: Intervalle = de(1.875, 2);
/** Les outils quittent le sol et forment la couronne. */
export const COURONNE: Intervalle = de(2, 2.3);
/** La couronne tourne : un cran par besoin, puis un palier pour lire. */
export const TOUR: Intervalle = de(2.3, 4.3);
export const CRANS = 5;
const PAS = (TOUR[1] - TOUR[0]) / CRANS;
/** L'objet à montrer devant, de 0 à 4. La couronne le rejoint dans le temps :
 * aucune position du défilement ne la laisse entre deux objets. */
export const cranVise = (p: number) => Math.min(CRANS - 1, Math.max(0, Math.floor((p - TOUR[0]) / PAS)));
/** Le milieu du palier du cran `i`. */
export const palier = (i: number) => TOUR[0] + (i + 0.7) * PAS;
/** Où l'on reprend la page en sortant de la couronne, au toucher. */
export const APRES_COURONNE = ecrans(4.45);
/** Les arrêts au doigt avant la couronne : les offres, puis le déclic passé. */
export const ARRETS_AVANT = [ecrans(0.45), ecrans(0.9), ecrans(1.2), ecrans(1.5), ecrans(1.75), DECLIC[1]] as const;
/** Et après : la file à côté du suivi, puis le suivi lu. */
export const ARRETS_APRES = [APRES_COURONNE, ecrans(4.7), ecrans(5), ecrans(5.34), ecrans(5.6)] as const;
/** La couronne s'ouvre : les objets se mettent en file à côté du suivi. */
export const FILE: Intervalle = de(4.3, 4.55);
/** Le cadre du suivi arrive. */
export const SUIVI: Intervalle = de(4.35, 4.65);
/** La famille de rang `i` entre dans le suivi, à son tour. */
export const entree = (i: number): Intervalle => de(4.6 + i * 0.12, 4.82 + i * 0.12);
export const FIN = ecrans(5.3);
/** Les offres qui lui tombent dessus : leur chute se joue dans le temps. */
export const CHUTES = [ecrans(0.5), ecrans(1), ecrans(1.5)] as const;

/** Les textes qui se relaient, avec la part de course où ils se lisent. */
export const TEXTES = {
  accueil: de(0, 0.9),
  dispersion: de(0.9, 2.06),
  rangement: [TOUR[1], ecrans(5.34)],
  suivi: de(5.34, 5.9),
} as const satisfies Record<string, Intervalle>;

export type Texte = keyof typeof TEXTES;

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
