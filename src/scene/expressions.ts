// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les visages et les symboles d'Aïo, en SVG. Les formes et les couleurs
// viennent de la marque (`Aio.svelte`, ADR-0036).
const A = "#d92a63";
const F = "#b8204f";
const D = "#fde8ef";
const E = "#0f1319";
const B = "#ffffff";

export type Expression = "submerge" | "declic" | "emerveille" | "concentre" | "soulage";
export type Geste = "coule" | "tremble" | "surgit" | "scintille";

const trait = (d: string, couleur = E, epaisseur = 5) =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Les deux yeux : `oeil` dessine un œil centré en (0,0) ; le côté vaut -1 à gauche.
const paire = (oeil: (cote: number) => string) =>
  [-1, 1].map((c) => `<g transform="translate(${c * 42},-10)">${oeil(c)}</g>`).join("");

function spirale(sens: number, phase: number) {
  let d = "";
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const a = t * Math.PI * 5 + phase;
    const r = 1 + t * 12;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r * sens).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }
  return `<circle r="17" fill="${B}"/>${trait(d, E, 3.5)}`;
}

const sourcil = trait("M-14 -24 L13 -19", B, 11) + trait("M-14 -24 L13 -19", E, 5.5);
const oeilAttentif = (regard: number) => (cote: number) => {
  const x = 1 - cote * regard * 0.75;
  return `<g transform="scale(${-cote},1)"><circle r="14" fill="${B}" stroke="${E}" stroke-width="3"/><circle cx="${x}" cy="1" r="9" fill="${E}"/><circle cx="${x + 3}" cy="-2.5" r="3" fill="${B}"/><circle cx="${x - 3}" cy="5" r="1.5" fill="${B}"/>${sourcil}</g>`;
};
const oeilGrand = () =>
  `<circle r="18" fill="${B}" stroke="${E}" stroke-width="3"/><circle r="7" fill="${E}"/><circle cx="2" cy="-2.5" r="2" fill="${B}"/>`;
// Grands yeux brillants, pupilles baissées vers l'objet.
const oeilEmerveille = (regard: number) => () =>
  `<circle r="18" fill="${B}" stroke="${E}" stroke-width="3"/><circle cx="${regard * 1.3}" cy="7" r="11" fill="${E}"/><circle cx="${regard * 1.3 + 4}" cy="2.5" r="4" fill="${B}"/><circle cx="${regard * 1.3 - 4}" cy="12" r="2" fill="${B}"/>`;
const arc = () => trait("M-13 5 Q0 -15 13 5", B, 11) + trait("M-13 5 Q0 -15 13 5", E, 5.5);
const clin = trait("M-13 0 Q0 7 13 0", E, 5.5);

export const YEUX = {
  spirales: (phase: number) => paire((c) => spirale(-c, phase * -c)),
  grands: () => paire(oeilGrand),
  emerveilles: (regard: number) => paire(oeilEmerveille(regard)),
  arcs: () => paire(arc),
  attentifs: (regard: number) => paire(oeilAttentif(regard)),
  fermes: () => paire(() => clin),
  clinAttentif: () => paire((c) => `<g transform="scale(${-c},1)">${clin}${sourcil}</g>`),
};

export const BOUCHES = {
  petite: trait("M-22 32 Q0 46 22 32"),
  sourire: trait("M-14 37 Q0 46 14 37"),
  tremblante: trait("M-26 41 Q-19.5 30 -13 39 T0 39 T13 39 T26 37"),
  ronde: `<ellipse cy="42" rx="12" ry="15" fill="${E}"/>`,
  grande: `<path d="M-30 29 Q0 70 30 29 Q0 41 -30 29Z" fill="${E}" stroke="${E}" stroke-width="4" stroke-linejoin="round"/>`,
};

/** Le visage seul, dans le carré de côté 152 centré. */
export function visage(yeux: string, bouche: string): string {
  const tache = `<g transform="translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-76 -76 152 152" width="384" height="384"><clipPath id="v"><circle r="73.6"/></clipPath><circle r="73.6" fill="${D}"/><g clip-path="url(#v)" fill="${F}">${tache}<g transform="scale(-1,1)">${tache}</g></g>${yeux}<path d="M-13 6 Q0 -2 13 6 Q8 20 0 20 Q-8 20 -13 6Z" fill="${E}"/>${bouche}</svg>`;
}

export type Symbole = {
  svg: string;
  /** [x, y, largeur, hauteur] dans le repère du dessin. */
  cadre: [number, number, number, number];
  geste: Geste;
};

const carre = (x: number, y: number, d: number): Symbole["cadre"] => [x - d, y - d, 2 * d, 2 * d];
const goutte = (x: number, y: number, s: number, r: number): Symbole => ({
  svg: `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M0 -17 C5 -8 11 -1 11 6 A11 11 0 0 1 -11 6 C-11 -1 -5 -8 0 -17Z" fill="#d9ecff" stroke="#4f7fb8" stroke-width="3.5" stroke-linejoin="round"/>${trait("M-5 6 Q-5 11 0 12", B, 3)}</g>`,
  cadre: carre(x, y, 22 * s),
  geste: "coule",
});
const eclat = (x: number, y: number, r: number): Symbole => ({
  svg: `<path transform="translate(${x},${y}) scale(${r})" d="M0 -1 Q.15 -.15 1 0 Q.15 .15 0 1 Q-.15 .15 -1 0 Q-.15 -.15 0 -1Z" fill="${B}" stroke="${A}" stroke-width="${3.5 / r}" stroke-linejoin="round"/>`,
  cadre: carre(x, y, r + 4),
  geste: "scintille",
});
const gribouillis =
  "M-52 -116 C-58 -142 -20 -152 -16 -130 C-12 -108 -46 -112 -30 -134 C-12 -156 26 -140 14 -122 C2 -106 -14 -132 8 -143 C30 -152 50 -128 34 -118 C20 -110 22 -140 54 -132";
const exclamation = "M104 -142 L98 -102";

/** Les symboles autour de la tête : dessinés, jamais écrits. */
export const SYMBOLES: Record<Expression, Symbole[]> = {
  submerge: [
    { svg: trait(gribouillis, B, 10) + trait(gribouillis, F, 4.5), cadre: [-68, -160, 136, 62], geste: "tremble" },
    goutte(108, -60, 1.15, 18),
    goutte(126, -16, 0.8, 28),
    goutte(-112, -48, 0.95, -22),
  ],
  declic: [
    {
      svg: `${trait(exclamation, B, 17)}<circle cx="95" cy="-78" r="8.5" fill="${B}"/>${trait(exclamation, A, 9)}<circle cx="95" cy="-78" r="5" fill="${A}"/>`,
      cadre: [80, -154, 36, 94],
      geste: "surgit",
    },
  ],
  emerveille: [eclat(-118, -70, 14), eclat(116, -84, 18)],
  concentre: [],
  soulage: [eclat(-110, -86, 22), eclat(112, -62, 16), eclat(86, -118, 11)],
};
