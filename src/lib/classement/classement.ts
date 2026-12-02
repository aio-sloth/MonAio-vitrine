// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le classement des offres, porté du produit
// (`backend/app/services/classement.py`). Il ne sert qu'à la page Démo,
// sur des offres fictives. Les noms des champs restent ceux du produit
// et du jeu de cas, pour que la copie se compare au produit sans
// traduction. Aucune dépendance, aucune horloge : la date de référence
// est un paramètre.

// Le commit du produit où la copie a été comparée, affiché sur la Démo :
// à changer à chaque mise à jour, après avoir rejoué le jeu de cas.
export const VERSION_ORIGINE = "classement.py, commit f2738ea du produit";

export type Nature = "permis" | "langue";

export interface Exigence {
  nature: Nature;
  code: string;
  libelle: string;
  exigee: boolean;
}

export interface OffreAClasser {
  id: string;
  competences_demandees: readonly string[];
  salaire_min: number | null;
  salaire_max: number | null;
  // ISO 8601. L'âge se lit sur la création, jamais sur une mise à jour.
  date_creation: string;
  lieu_a_verifier?: boolean;
  peu_de_candidats?: boolean;
  experience_exigee_mois?: number | null;
  debutant_accepte?: boolean;
  exigences?: readonly Exigence[];
  sans_appellation?: boolean;
}

export interface ProfilAClasser {
  competences: readonly string[];
  salaire_min: number | null;
  salaire_max: number | null;
  annees_d_experience?: number | null;
  // Absents : le profil n'en dit rien et rien n'est exigé.
  permis?: readonly string[] | null;
  langues?: readonly string[];
}

export type Signal =
  | "salaire_dans_la_fourchette"
  | "salaire_inconnu"
  | "salaire_sous_le_minimum"
  | "lieu_a_verifier"
  | "peu_de_candidats"
  | "debutant_accepte";

export type Raison =
  | { type: "competences"; declarees: number; demandees: number }
  | { type: "experience_demandee"; mois: number }
  | { type: "exigence_non_remplie"; nature: Nature; code: string; libelle: string }
  | { type: Signal };

export interface Classement {
  // Plus petit, plus haut. Jamais montré au visiteur.
  rang: number;
  raisons: Raison[];
}

// Le français est toujours tenu : toutes les offres sont en France.
const FRANCAIS = "FR";
const AGE_LIMITE_MS = 60 * 24 * 3600 * 1000;

// Les paliers : 0 pour le meilleur. Dans l'ordre de priorité, le premier
// pèse le plus.
const PALIERS_DE_POSTE = 2;
const PALIERS_DE_COMPETENCES = 5;
const [TOUTES, AU_MOINS_LA_MOITIE, NEUTRE, MOINS_DE_LA_MOITIE, AUCUNE] = [0, 1, 2, 3, 4];
const PALIERS_D_EXPERIENCE = 2;
const PALIERS_D_EXIGENCE = 2;
const PALIERS_D_AGE = 2;
const PALIERS_DE_SALAIRE = 3;
const [ATTEINT, INCONNU, SOUS_LE_MINIMUM] = [0, 1, 2];

function paliersDeCompetences(declarees: number, demandees: number, profil: ProfilAClasser) {
  // Sans compétence déclarée, aucune offre n'en sait plus qu'une autre.
  if (demandees === 0 || profil.competences.length === 0) return NEUTRE;
  if (declarees === demandees) return TOUTES;
  if (2 * declarees >= demandees) return AU_MOINS_LA_MOITIE;
  return declarees > 0 ? MOINS_DE_LA_MOITIE : AUCUNE;
}

function salaire(offre: OffreAClasser, profil: ProfilAClasser): [number, Signal | null] {
  if (profil.salaire_min === null && profil.salaire_max === null) return [ATTEINT, null];
  const bas = offre.salaire_min ?? offre.salaire_max;
  const haut = offre.salaire_max ?? offre.salaire_min;
  if (bas === null || haut === null) return [INCONNU, "salaire_inconnu"];
  if (profil.salaire_min !== null && haut < profil.salaire_min) {
    return [SOUS_LE_MINIMUM, "salaire_sous_le_minimum"];
  }
  // Mieux payée que le maximum compte comme dans la fourchette : le
  // maximum est une cible, pas un plafond.
  return [ATTEINT, "salaire_dans_la_fourchette"];
}

// Les codes que le profil tient de cette nature ; null quand il n'en dit
// rien, et rien n'est alors exigé.
function tenues(profil: ProfilAClasser, nature: Nature): Set<string> | null {
  if (nature === "permis") return profil.permis ? new Set(profil.permis) : null;
  if (!profil.langues || profil.langues.length === 0) return null;
  return new Set([...profil.langues, FRANCAIS]);
}

// Les permis puis les langues exigés que le profil n'a pas, par code.
function exigencesNonRemplies(offre: OffreAClasser, profil: ProfilAClasser) {
  const manquantes = (offre.exigences ?? []).filter((exigence) => {
    const detenues = tenues(profil, exigence.nature);
    return exigence.exigee && detenues !== null && !detenues.has(exigence.code);
  });
  manquantes.sort(
    (a, b) =>
      Number(a.nature !== "permis") - Number(b.nature !== "permis") ||
      (a.code < b.code ? -1 : a.code > b.code ? 1 : 0),
  );
  return manquantes.map(
    ({ nature, code, libelle }): Raison => ({ type: "exigence_non_remplie", nature, code, libelle }),
  );
}

/** Le rang de l'offre pour ce profil à cette date, et ses raisons. */
export function classer(
  offre: OffreAClasser,
  profil: ProfilAClasser,
  reference: string,
): Classement {
  const demandees = new Set(offre.competences_demandees);
  const declarees = [...demandees].filter((c) => profil.competences.includes(c)).length;
  const [palierDeSalaire, raisonDeSalaire] = salaire(offre, profil);
  const exigee = offre.experience_exigee_mois ?? null;
  const annees = profil.annees_d_experience ?? null;
  const tropExigeante = exigee !== null && annees !== null && exigee > 12 * annees;
  const nonRemplies = exigencesNonRemplies(offre, profil);
  const ageMs = Date.parse(reference) - Date.parse(offre.date_creation);
  const paliers: [number, number][] = [
    [offre.sans_appellation ? 1 : 0, PALIERS_DE_POSTE],
    [paliersDeCompetences(declarees, demandees.size, profil), PALIERS_DE_COMPETENCES],
    [tropExigeante ? 1 : 0, PALIERS_D_EXPERIENCE],
    [nonRemplies.length > 0 ? 1 : 0, PALIERS_D_EXIGENCE],
    [ageMs <= AGE_LIMITE_MS ? 0 : 1, PALIERS_D_AGE],
    [palierDeSalaire, PALIERS_DE_SALAIRE],
  ];
  const rang = paliers.reduce((r, [valeur, nombre]) => r * nombre + valeur, 0);
  const raisons: Raison[] = [{ type: "competences", declarees, demandees: demandees.size }];
  if (exigee !== null) raisons.push({ type: "experience_demandee", mois: exigee });
  if (offre.debutant_accepte) raisons.push({ type: "debutant_accepte" });
  raisons.push(...nonRemplies);
  if (raisonDeSalaire !== null) raisons.push({ type: raisonDeSalaire });
  if (offre.lieu_a_verifier) raisons.push({ type: "lieu_a_verifier" });
  if (offre.peu_de_candidats) raisons.push({ type: "peu_de_candidats" });
  return { rang, raisons };
}

const decroissant = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

/** Les offres dans l'ordre : par rang, puis de la création la plus
 * récente à la plus ancienne, puis par identifiant décroissant. */
export function ordonner<O extends OffreAClasser>(
  offres: readonly O[],
  profil: ProfilAClasser,
  reference: string,
): { offre: O; classement: Classement }[] {
  return offres
    .map((offre) => ({ offre, classement: classer(offre, profil, reference) }))
    .sort(
      (a, b) =>
        a.classement.rang - b.classement.rang ||
        decroissant(a.offre.date_creation, b.offre.date_creation) ||
        decroissant(a.offre.id, b.offre.id),
    );
}
