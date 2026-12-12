// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les offres semblables, portées du produit
// (`backend/app/services/empreinte.py`, `models/normalisation.py` et
// `_groupes` de `services/feed.py`). Le produit garde le sha256 de la
// clé ; ici la clé suffit, rien n'est enregistré. Comparée au même commit
// du produit que le classement (`VERSION_ORIGINE`).
import { ordonner, type OffreAClasser, type ProfilAClasser } from "./classement.ts";

// « (H/F) », « F/H », « (h/f/x) » : la marque de genre qu'une source
// ajoute à l'intitulé et qu'une autre omet. Les bords de mot se lisent sur
// les lettres Unicode, comme en Python.
const MARQUE_DE_GENRE =
  /\(?\s*(?<![\p{L}\p{N}_])[hf]\s*\/\s*[hf](?:\s*\/\s*x)?(?![\p{L}\p{N}_])\s*\)?/giu;
// Ce qui ne sépare plus rien une fois la marque retirée : « Dev - ».
const BORDS = /^[ \-–—|,:]+|[ \-–—|,:]+$/g;

/** Sans accent ni casse, espaces resserrés. */
const normaliser = (texte: string) =>
  texte.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().split(/\s+/).filter(Boolean).join(" ");

/** La clé de l'intitulé, de l'entreprise et du département. Aucune sans
 * entreprise : l'intitulé et le lieu seuls confondraient des offres
 * distinctes. */
export function empreinte(
  intitule: string,
  entreprise: string | null,
  departement: string | null,
): string | null {
  const nom = normaliser(entreprise ?? "");
  if (!nom) return null;
  const titre = normaliser(intitule.replace(MARQUE_DE_GENRE, " ")).replace(BORDS, "");
  return [titre, nom, departement ?? ""].join("|");
}

interface OffreARegrouper extends OffreAClasser {
  intitule: string;
  entreprise: string | null;
  departement: string | null;
}

export const cleDeGroupe = (o: OffreARegrouper) =>
  empreinte(o.intitule, o.entreprise, o.departement) ?? o.id;

/** Une offre par groupe, dans l'ordre du classement : la mieux classée
 * représente les semblables, elle comprise. */
export function regrouper<O extends OffreARegrouper>(
  offres: readonly O[],
  profil: ProfilAClasser,
  reference: string,
) {
  const groupes = new Map<
    string,
    ReturnType<typeof ordonner<O>>[number] & { cle: string; semblables: O[] }
  >();
  for (const classee of ordonner(offres, profil, reference)) {
    const cle = cleDeGroupe(classee.offre);
    const groupe = groupes.get(cle);
    if (groupe) groupe.semblables.push(classee.offre);
    else groupes.set(cle, { ...classee, cle, semblables: [classee.offre] });
  }
  return [...groupes.values()];
}
