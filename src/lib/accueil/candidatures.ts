// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// L'exemple fictif du suivi, lu par l'Accueil et par la scène en 3D.
export type Candidature = {
  poste: string;
  entreprise: string;
  canal: string;
  etat: string;
  suite: string;
  note?: string;
};

export const CANDIDATURES: Candidature[] = [
  {
    poste: "Intégratrice web",
    entreprise: "Brasserie du Cadran",
    canal: "Relation",
    etat: "En entretien",
    suite: "Entretien le 1er décembre à 14 h 30",
    note: "Note\u00a0: préparer deux exemples de sites.",
  },
  {
    poste: "Développeuse web",
    entreprise: "Fonderie des Alizés",
    canal: "Candidature spontanée",
    etat: "Envoyée",
    suite: "À relancer depuis le 25 novembre",
  },
  {
    poste: "Développeuse front-end",
    entreprise: "Coopérative Lanterne",
    canal: "Site de l’entreprise",
    etat: "Refusée",
    suite: "Envoyée le 6 novembre, refusée le 20",
  },
  {
    poste: "Alternance en développement web",
    entreprise: "Association Le Phare",
    canal: "Salon ou job dating",
    etat: "Envoyée",
    suite: "Envoyée le 27 novembre",
  },
];
