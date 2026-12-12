// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les offres et le profil de la page Démo : tout est inventé, y compris
// les entreprises et les salaires. Aucune source n'y est nommée.
import {
  ordonner,
  type Classement,
  type OffreAClasser,
  type ProfilAClasser,
  type Raison,
} from "./classement.ts";
import { cleDeGroupe, regrouper } from "./empreinte.ts";

// La date de référence est fixe : la page construite ne dépend pas du
// jour de sa construction.
export const REFERENCE = "2026-11-27T12:00:00Z";

export const PROFIL: ProfilAClasser = {
  competences: ["Python", "PostgreSQL"],
  salaire_min: 36000,
  salaire_max: null,
  annees_d_experience: 2,
};

export const COMPETENCES = [
  "Python",
  "PostgreSQL",
  "Docker",
  "TypeScript",
  "React",
  "Linux",
  "Kubernetes",
];

// Le bas du curseur de salaire : aucun minimum.
export const SALAIRE_AUCUN = 29000;
export const SALAIRE_LE_PLUS_HAUT = 56000;

export interface OffreDeDemo extends OffreAClasser {
  intitule: string;
  entreprise: string;
  departement: string;
  lieu: string;
  contrat: string;
}

const offre = (
  id: string,
  fixe: Pick<
    OffreDeDemo,
    "entreprise" | "lieu" | "departement" | "contrat" | "competences_demandees"
  > &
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
      departement: "33",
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
      departement: "35",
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
      departement: "35",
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
      departement: "69",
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
      departement: "59",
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
      departement: "44",
      contrat: "CDI",
      competences_demandees: ["Python", "PostgreSQL", "Docker"],
      experience_exigee_mois: 24,
      lieu_a_verifier: true,
    },
    "Développeur back-end Python",
    "11-18",
    [40000, 46000],
  ),
  offre(
    "o7",
    {
      entreprise: "Fabrique Cardamome",
      lieu: "Angers",
      departement: "49",
      contrat: "CDI",
      competences_demandees: ["Python", "Docker"],
      debutant_accepte: true,
    },
    "Développeur Python junior",
    "11-15",
    [31000, 34000],
  ),
  // La même offre que « o3 », publiée ailleurs avec « (H/F) ».
  offre(
    "o8",
    {
      entreprise: "Atelier Nimbus",
      lieu: "Rennes",
      departement: "35",
      contrat: "CDI",
      competences_demandees: ["Python", "PostgreSQL", "Docker"],
      experience_exigee_mois: 24,
    },
    "Développeur back-end Python (H/F)",
    "11-20",
    [36000, 38000],
  ),
];

export const euros = (n: number) => `${n.toLocaleString("fr-FR")} €`.replace(/\s/g, "\u00a0");

/** La raison, dite au visiteur : jamais de note, ni de rang. */
export function dire(raison: Raison): string {
  switch (raison.type) {
    case "competences":
      return raison.demandees === 0
        ? "Aucune compétence demandée"
        : `${raison.declarees} compétence${raison.declarees > 1 ? "s" : ""} de votre profil sur ${raison.demandees} demandée${raison.demandees > 1 ? "s" : ""}`;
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

export function direProfil(p: ProfilAClasser) {
  const texte = [
    `compétences\u00a0: ${p.competences.join(", ")}`,
    p.salaire_min !== null ? `salaire minimum\u00a0: ${euros(p.salaire_min)} par an` : null,
    p.annees_d_experience != null ? `${p.annees_d_experience}\u00a0ans d’expérience` : null,
  ]
    .filter(Boolean)
    .join("\u00a0; ");
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

export function direSalaire({ salaire_min: bas, salaire_max: haut }: OffreAClasser) {
  if (bas !== null && haut !== null) {
    // Une seule fois le signe, après le haut de la fourchette.
    return `${euros(bas).slice(0, -2)} à ${euros(haut)} par an`;
  }
  const seul = bas ?? haut;
  return seul === null ? null : `${euros(seul)} par an`;
}

/** Ce qu'une carte écrit : la page construite et son script le disent
 * avec les mêmes mots. */
export const carte = (offre: OffreDeDemo, classement: Classement, semblables: OffreDeDemo[]) => ({
  titre: offre.intitule,
  qui: `${offre.entreprise}\u00a0· ${offre.lieu}\u00a0· ${offre.contrat}`,
  quoi: [offre.competences_demandees.join(", "), direSalaire(offre)].filter(Boolean).join("\u00a0· "),
  raisons: classement.raisons.map(dire),
  semblables:
    semblables.length > 1
      ? `${semblables.length} offres semblables sur cette carte\u00a0: ${semblables.map((o) => `«\u00a0${o.intitule}\u00a0»`).join(" et ")}`
      : "",
});

/** Les cartes de la liste, offres semblables réunies. */
export const cartesReunies = (profil: ProfilAClasser) =>
  regrouper(OFFRES, profil, REFERENCE).map((g) => ({
    cle: g.cle,
    ...carte(g.offre, g.classement, g.semblables),
  }));

/** Les mêmes avant regroupement : la mieux classée d'un groupe garde la
 * carte du groupe, les autres ont la leur. */
export function cartesSeparees(profil: ProfilAClasser) {
  const vus = new Set<string>();
  return ordonner(OFFRES, profil, REFERENCE).map(({ offre, classement }) => {
    const commun = cleDeGroupe(offre);
    const cle = vus.has(commun) ? offre.id : commun;
    vus.add(commun);
    return { cle, ...carte(offre, classement, [offre]) };
  });
}
