// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les outils éparpillés, dessinés dans des canvas : aucune image à charger.
// Tout ce qu'ils montrent est fictif.
export type Famille = "tableur" | "onglets" | "cv" | "mails" | "agenda";
export const FAMILLES: Famille[] = ["tableur", "onglets", "cv", "mails", "agenda"];

export const ENCRE = "#0f1319";
const GRIS = "#5a6472";
const TRAIT = "#d5d9df";
const BLANC = "#ffffff";

export function plume(g: CanvasRenderingContext2D, police: string) {
  return {
    g,
    ecrire(texte: string, x: number, y: number, taille: number, graisse = 400, couleur = ENCRE, max = 2000) {
      g.fillStyle = couleur;
      let corps = taille;
      do {
        g.font = `${graisse} ${corps}px "${police}", system-ui, sans-serif`;
        corps -= 1;
      } while (g.measureText(texte).width > max && corps > 14);
      g.fillText(texte, x, y);
    },
    boite(x: number, y: number, l: number, h: number, couleur: string, rayon = 8) {
      g.fillStyle = couleur;
      g.beginPath();
      g.roundRect(x, y, l, h, rayon);
      g.fill();
    },
  };
}
export type Plume = ReturnType<typeof plume>;
export type Dessin = (p: Plume, l: number, h: number) => void;

const tableur: Dessin = ({ ecrire, boite }, l, h) => {
  boite(0, 0, l, 96, "#1f6b45", 0);
  ecrire("suivi_candidatures_v3", 30, 64, 46, 700, BLANC, l - 60);
  boite(0, 96, l, 62, "#e8ecef", 0);
  const colonnes = [0, 0.42, 0.72].map((c) => c * l);
  ["Entreprise", "Envoyé", "Réponse ?"].forEach((t, i) => ecrire(t, colonnes[i]! + 18, 140, 34, 700));
  const rangees = [["Brasserie Cadran", "oui", "entretien ?"], ["Fonderie Alizés", "18/11", ""], ["Coop. Lanterne", "??", "non"], ["Le Phare", "", ""]];
  rangees.forEach((rangee, j) => {
    const y = 158 + j * 68;
    rangee.forEach((t, i) => ecrire(t, colonnes[i]! + 18, y + 46, 34));
    boite(0, y + 66, l, 3, TRAIT, 0);
  });
  for (const x of colonnes.slice(1)) boite(x, 96, 3, h, TRAIT, 0);
};

const onglets: Dessin = ({ ecrire, boite }, l) => {
  boite(0, 0, l, 90, "#cfd4db", 0);
  const largeur = l / 5;
  ["Offres", "Offres (2)", "Emploi", "Carrières", "Jobs"].forEach((t, i) => {
    boite(i * largeur + 6, 16, largeur - 12, 74, i === 2 ? BLANC : "#e8ecef", 14);
    ecrire(t, i * largeur + 24, 66, 32, 600, ENCRE, largeur - 48);
  });
  boite(30, 118, l - 60, 58, "#eef0f3", 29);
  ecrire("emplois.exemple.test", 60, 158, 32, 400, GRIS);
  for (let j = 0; j < 3; j++) {
    boite(30, 206 + j * 82, l * 0.62, 26, ENCRE);
    boite(30, 244 + j * 82, l * 0.42, 18, TRAIT);
  }
};

const cv =
  (fichier: string): Dessin =>
  ({ ecrire, boite }, l, h) => {
    boite(36, 38, 90, 90, "#c3c9d2", 45);
    boite(148, 56, l - 190, 26, ENCRE);
    boite(148, 102, l - 230, 18, TRAIT);
    for (let j = 0; j < 3; j++) {
      boite(36, 170 + j * 88, 150, 20, ENCRE);
      for (let k = 0; k < 2; k++) boite(36, 206 + j * 88 + k * 26, l - 72 - k * 70, 12, TRAIT);
    }
    boite(0, h - 92, l, 92, "#eef0f3", 0);
    ecrire(fichier, 30, h - 32, 42, 700, ENCRE, l - 60);
  };

const courriel =
  (expediteur: string, objet: string, ligne: string): Dessin =>
  ({ g, ecrire, boite }, l) => {
    boite(34, 52, 100, 74, GRIS, 10);
    g.strokeStyle = BLANC;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(40, 60);
    g.lineTo(84, 96);
    g.lineTo(128, 60);
    g.stroke();
    ecrire(expediteur, 168, 78, 40, 700, ENCRE, l - 200);
    ecrire(objet, 168, 134, 42, 600, ENCRE, l - 200);
    ecrire(ligne, 34, 208, 36, 400, GRIS, l - 68);
  };

const agenda: Dessin = ({ ecrire, boite }, l, h) => {
  boite(0, 0, l, 100, ENCRE, 0);
  ecrire("Décembre", 30, 68, 48, 700, BLANC);
  ecrire("entretien le ?", l - 270, 66, 34, 600, BLANC, 240);
  const colonne = (l - 40) / 7;
  const rangee = (h - 130) / 4;
  for (let n = 1; n <= 28; n++) {
    const x = 20 + ((n - 1) % 7) * colonne;
    const y = 116 + Math.floor((n - 1) / 7) * rangee;
    if (n === 1 || n === 17) boite(x + 4, y, colonne - 8, rangee - 8, n === 1 ? "#4f7fb8" : TRAIT);
    ecrire(String(n), x + 14, y + 38, 30, 600, n === 1 ? BLANC : ENCRE);
  }
};

export type Outil = {
  famille: Famille;
  dessin: Dessin;
  l: number;
  h: number;
  /** Au sol : [position x, position y, tour, redressement de 0 à 1, hauteur]. */
  sol: [number, number, number, number, number];
};

export const OUTILS: Outil[] = [
  { famille: "tableur", dessin: tableur, l: 3.3, h: 2.1, sol: [-3.1, 2.6, 0.26, 0.2, 0.1] },
  { famille: "onglets", dessin: onglets, l: 3.2, h: 1.9, sol: [2.8, 3.9, -0.24, 0.1, 0.05] },
  { famille: "onglets", dessin: onglets, l: 2.7, h: 1.6, sol: [-3.4, -1.6, -0.42, 0.15, 0.1] },
  { famille: "cv", dessin: cv("CV_final.pdf"), l: 1.45, h: 2, sol: [2.55, 0.4, 0.34, 0.78, 1.1] },
  { famille: "cv", dessin: cv("CV_final_v2.pdf"), l: 1.45, h: 2, sol: [-2.35, 0.3, -0.4, 0.7, 0.95] },
  { famille: "cv", dessin: cv("CV_vrai_final.pdf"), l: 1.45, h: 2, sol: [3.5, -2.2, 0.55, 0.05, 0.1] },
  { famille: "mails", dessin: courriel("Brasserie du Cadran", "Votre entretien", "Rendez-vous le 1er décembre à 14 h 30."), l: 3.2, h: 1, sol: [1.2, -4.1, 0.2, 0, 0] },
  { famille: "mails", dessin: courriel("Moi", "Candidature spontanée", "Envoyée le 18. Toujours rien."), l: 3.2, h: 1, sol: [-1.9, -4, -0.22, 0, 0.1] },
  { famille: "agenda", dessin: agenda, l: 2.4, h: 2, sol: [0.1, 4.6, 0.12, 0.2, 0.1] },
];

/** Les trois objets qui lui tombent dessus : lequel, et comment il se pose. */
export const PILE = [
  { objet: 7, dx: -0.15, tour: -0.08 },
  { objet: 8, dx: 0.3, tour: 0.12 },
  { objet: 0, dx: -0.2, tour: -0.1 },
];

/** En l'air, un objet par famille, côte à côte : [x, y, échelle]. */
export const PLACES_ETAGERE: Record<Famille, [number, number, number]> = {
  tableur: [-2.05, 2.55, 0.9],
  onglets: [1.95, 2.55, 0.9],
  cv: [-2.55, 0.25, 0.92],
  mails: [0.05, 0.35, 0.82],
  agenda: [2.55, 0.25, 0.82],
};
