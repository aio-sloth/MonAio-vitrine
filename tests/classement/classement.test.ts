// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le jeu de cas du produit (`backend/tests/fixtures/classement/cas.json`,
// commit f2738ea), rejoué sur le classement porté. Lancé par
// `npm run test:unitaire`, avec le lanceur de tests de Node.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ordonner,
  type OffreAClasser,
  type ProfilAClasser,
  type Raison,
} from "../../src/lib/classement/classement.ts";

interface Cas {
  nom: string;
  reference: string;
  profil: ProfilAClasser;
  offres: OffreAClasser[];
  ordre_attendu: string[];
  raisons_attendues: Record<string, Raison[]>;
}

const { cas } = JSON.parse(
  readFileSync(new URL("./cas.json", import.meta.url), "utf8"),
) as { cas: Cas[] };

test("le jeu de cas du produit n'est pas vide", () => {
  assert.ok(cas.length >= 23);
});

for (const c of cas) {
  test(c.nom, () => {
    const rendu = ordonner(c.offres, c.profil, c.reference);
    assert.deepEqual(
      rendu.map(({ offre }) => offre.id),
      c.ordre_attendu,
    );
    for (const { offre, classement } of rendu) {
      assert.deepEqual(classement.raisons, c.raisons_attendues[offre.id]);
    }
  });
}
