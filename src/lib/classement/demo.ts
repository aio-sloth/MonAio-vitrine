// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les offres et le profil de la page Démo : tout est inventé, y compris
// les entreprises et les salaires. Aucune source n'y est nommée.
import type { OffreAClasser, ProfilAClasser, Raison } from "./classement.js";

// La date de référence est fixe : la page construite ne dépend pas du
// jour de sa construction.
export const REFERENCE = "2026-11-27T12:00:00Z";

export const PROFIL: ProfilAClasser = {
  competences: ["Python", "PostgreSQL"],
  salaire_min: 36000,
  salaire_max: null,
  annees_d_experience: 2,
};

export interface OffreDeDemo extends OffreAClasser {
  intitule: string;
  entreprise: string;
  lieu: string;
  contrat: string;
}

const offre = (
  id: string,
  fixe: Pick<OffreDeDemo, "entreprise" | "lieu" | "contrat" | "competences_demandees"> &
    Partial<OffreAClasser>,
  intitule: string,
  jour: string,
  salaire: [number | null, number | null] = [null, null],
): OffreDeDemo => ({
  ...fixe,
  id,
  intitule,
  salaire_min: salaire[0],
  salaire_max: salaire[1],
  date_creation: `2026-${jour}T09:00:00Z`,
});

// Dans l'ordre où elles arrivent, pas dans celui du classement.
export const OFFRES: OffreDeDemo[] = [
  offre(
    "o1",
    {
      entreprise: "Studio Pamplemousse",
      lieu: "Bordeaux",
      contrat: "Alternance",
      competences_demandees: ["TypeScript", "React"],
      debutant_accepte: true,
      peu_de_candidats: true,
    },
    "Alternance développeur web",
    "11-24",
  ),
  offre(
    "o2",
    {
      entreprise: "Brasserie Numérique",
      lieu: "Rennes",
      contrat: "CDI",
      competences_demandees: ["Docker", "Kubernetes", "Linux"],
      experience_exigee_mois: 60,
    },
    "Ingénieur DevOps",
    "11-17",
    [48000, 55000],
  ),
  offre(
    "o3",
    {
      entreprise: "Atelier Nimbus",
      lieu: "Rennes",
      contrat: "CDI",
      competences_demandees: ["Python", "PostgreSQL", "Docker"],
      experience_exigee_mois: 24,
    },
    "Développeur back-end Python",
    "11-23",
    [36000, 38000],
  ),
  offre(
    "o4",
    {
      entreprise: "Coopérative Garance",
      lieu: "Lyon",
      contrat: "CDI",
      competences_demandees: ["TypeScript", "React", "PostgreSQL"],
      debutant_accepte: true,
    },
    "Développeur full stack",
    "11-22",
    [36000, 39000],
  ),
  offre(
    "o5",
    {
      entreprise: "Mutuelle des Tilleuls",
      lieu: "Lille",
      contrat: "CDI",
      competences_demandees: ["Linux", "Python"],
      experience_exigee_mois: 36,
    },
    "Administrateur systèmes Linux",
    "09-10",
    [34000, 37000],
  ),
  offre(
    "o6",
    {
      entreprise: "Atelier Nimbus",
      lieu: "Nantes",
      contrat: "CDI",
      competences_demandees: ["Python", "PostgreSQL", "Docker"],
      experience_exigee_mois: 24,
      lieu_a_verifier: true,
    },
    "Développeur back-end Python",
    "11-18",
    [40000, 46000],
  ),
];

const euros = (n: number) => `${n.toLocaleString("fr-FR")} €`.replace(/\s/g, " ");

/** La raison, dite au visiteur : jamais de note, ni de rang. */
export function dire(raison: Raison): string {
  switch (raison.type) {
    case "competences":
      return raison.demandees === 0
        ? "Aucune compétence demandée"
        : `${raison.declarees} compétence${raison.declarees > 1 ? "s" : ""} sur ${raison.demandees} demandée${raison.demandees > 1 ? "s" : ""} dans votre profil`;
    case "experience_demandee":
      return `Demande ${raison.mois} mois d’expérience`;
    case "exigence_non_remplie":
      return `Exige ${raison.nature === "permis" ? "le permis" : "la langue"} ${raison.libelle}`;
    case "salaire_dans_la_fourchette":
      return "Salaire dans votre fourchette";
    case "salaire_inconnu":
      return "Salaire non indiqué";
    case "salaire_sous_le_minimum":
      return "Salaire sous votre minimum";
    case "lieu_a_verifier":
      return "Lieu à vérifier";
    case "peu_de_candidats":
      return "Peu de candidats";
    case "debutant_accepte":
      return "Débutant accepté";
  }
}

export const direProfil = (p: ProfilAClasser) =>
  [
    `compétences : ${p.competences.join(", ")}`,
    p.salaire_min !== null ? `salaire minimum : ${euros(p.salaire_min)} par an` : null,
    p.annees_d_experience != null ? `${p.annees_d_experience} ans d’expérience` : null,
  ]
    .filter(Boolean)
    .join(" ; ");
