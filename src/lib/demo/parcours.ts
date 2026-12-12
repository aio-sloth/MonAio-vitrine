// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// L'état que les étapes de la Démo se partagent : ce qu'on fait à l'une se
// retrouve dans le suivi. Tout est inventé et rien n'est enregistré ; les
// états et les gestes sont ceux du produit, essayés à l'écran (#706).

// La date du parcours est fixe : la page ne dépend pas du jour.
export const AUJOURD_HUI = "27 novembre";

export const ETATS_DE_CANDIDATURE = [
  "Préparée",
  "Envoyée",
  "Relancée",
  "En entretien",
  "Proposition d’embauche",
  "Refusée",
  "Abandonnée",
] as const;
export type EtatDeCandidature = (typeof ETATS_DE_CANDIDATURE)[number];

export type Experience = { id: string; intitule: string; periode: string; montree: boolean };
export type Cv = {
  titre: string;
  experiences: Experience[];
  competences: { nom: string; montree: boolean }[];
};

export type Candidature = {
  id: string;
  poste: string;
  entreprise: string;
  canal: string;
  etat: EtatDeCandidature;
  historique: { etat: EtatDeCandidature; jour: string }[];
  notes: string[];
  entretien?: string;
  /** Jours sans réponse depuis l'envoi. */
  sansReponse?: number;
  cvEnvoye?: Cv;
};

export type MiseDeCote = { id: string; titre: string; entreprise: string; lieu: string };

export type Etat = {
  candidatures: Candidature[];
  misesDeCote: MiseDeCote[];
  monCv: Cv;
  suivant: number;
};

export const ENTREPRISES = [
  { nom: "Atelier Girouette", secteur: "Édition de logiciels", effectif: "20 à 49 salariés", commune: "Lyon" },
  { nom: "Studio Marmotte", secteur: "Conseil en informatique", effectif: "10 à 19 salariés", commune: "Villeurbanne" },
  { nom: "Pixels du Belvédère", secteur: "Programmation", effectif: "6 à 9 salariés", commune: "Lyon" },
];

export const debut = (): Etat => ({
  candidatures: [
    {
      id: "c1",
      poste: "Développeuse web",
      entreprise: "Fonderie des Alizés",
      canal: "Candidature spontanée",
      etat: "Envoyée",
      historique: [{ etat: "Envoyée", jour: "18 novembre" }],
      notes: [],
      sansReponse: 9,
    },
  ],
  misesDeCote: [],
  monCv: {
    titre: "Développeuse web",
    experiences: [
      { id: "e1", intitule: "Stage de développement web, PME fictive", periode: "2026", montree: true },
      { id: "e2", intitule: "Alternance, association fictive", periode: "2024 à 2025", montree: true },
      { id: "e3", intitule: "Vente en boulangerie", periode: "2022 à 2023", montree: true },
    ],
    competences: ["TypeScript", "React", "Python", "PostgreSQL", "Accueil des clients"].map((nom) => ({
      nom,
      montree: true,
    })),
  },
  suivant: 2,
});

export const aRelancer = (c: Candidature) =>
  c.canal === "Candidature spontanée" && c.etat === "Envoyée" && (c.sansReponse ?? 0) >= 7;

const nouvelle = (
  etat: Etat,
  champs: Pick<Candidature, "poste" | "entreprise" | "canal" | "etat">,
) => {
  const id = `c${etat.suivant++}`;
  etat.candidatures.unshift({
    ...champs,
    id,
    historique: [{ etat: champs.etat, jour: AUJOURD_HUI }],
    notes: [],
  });
  return id;
};

export function reperer(etat: Etat, offre: Omit<MiseDeCote, "id">) {
  etat.misesDeCote.push({ ...offre, id: `m${etat.suivant++}` });
}

export function candidaterAMiseDeCote(etat: Etat, id: string) {
  const offre = etat.misesDeCote.find((m) => m.id === id);
  if (!offre) return;
  etat.misesDeCote = etat.misesDeCote.filter((m) => m.id !== id);
  nouvelle(etat, {
    poste: offre.titre,
    entreprise: offre.entreprise,
    canal: "Offre repérée",
    etat: "Envoyée",
  });
}

/** La candidature spontanée chez cette entreprise, créée au besoin. */
export function preparer(etat: Etat, entreprise: string) {
  const deja = etat.candidatures.find((c) => c.entreprise === entreprise);
  if (deja) return deja.id;
  return nouvelle(etat, {
    poste: etat.monCv.titre,
    entreprise,
    canal: "Candidature spontanée",
    etat: "Préparée",
  });
}

export function changerEtat(c: Candidature, etat: EtatDeCandidature) {
  if (c.etat === etat) return;
  c.etat = etat;
  c.historique.unshift({ etat, jour: AUJOURD_HUI });
  c.sansReponse = undefined;
}

/** « J'ai candidaté » : le CV adapté est copié, puis ne change plus. */
export function candidaterAvecSonCv(etat: Etat, id: string, adapte: Cv) {
  const c = etat.candidatures.find((c) => c.id === id);
  if (!c) return;
  // Une copie par JSON : un état de Svelte ne passe pas `structuredClone`.
  c.cvEnvoye = JSON.parse(JSON.stringify(adapte)) as Cv;
  changerEtat(c, "Envoyée");
}

export function ajouterNote(c: Candidature, texte: string) {
  if (texte.trim()) c.notes.push(texte.trim());
}

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** `jour` et `heure` tels que les rendent les champs : « 2026-12-07 », « 14:00 ». */
export function daterEntretien(c: Candidature, jour: string, heure: string) {
  const [, mois, quantieme] = jour.split("-").map(Number);
  const [h, minutes] = heure.split(":");
  if (!mois || !quantieme || !h || !minutes) return;
  c.entretien = `${quantieme} ${MOIS[mois - 1]} à ${Number(h)} h ${minutes}`;
}
