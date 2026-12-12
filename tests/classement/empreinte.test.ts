// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les cas de `backend/tests/unit/test_empreinte.py`, rejoués sur la copie,
// puis le regroupement tel que le feed le fait (la mieux classée
// représente son groupe).
import assert from "node:assert/strict";
import { test } from "node:test";
import { empreinte, regrouper } from "../../src/lib/classement/empreinte.ts";

const attendue = empreinte("Développeur Python", "Acme", "69");

test("les marques de genre de l’intitulé ne comptent pas", () => {
  for (const intitule of [
    "Développeur Python (H/F)",
    "Développeur Python (F/H)",
    "Développeur Python H/F",
    "Développeur Python - F/H",
    "Développeur Python (h/f/x)",
    "Développeur Python ( H / F )",
    "(H/F) Développeur Python",
  ]) {
    assert.equal(empreinte(intitule, "Acme", "69"), attendue, intitule);
  }
});

test("ni les accents, ni la casse, ni les espaces ne comptent", () => {
  assert.equal(empreinte("  DEVELOPPEUR   python ", "ACMÉ", "69"), attendue);
});

test("deux offres distinctes n’ont pas la même empreinte", () => {
  for (const [intitule, entreprise, departement] of [
    ["Développeur Java", "Acme", "69"],
    ["Développeur Python", "Globex", "69"],
    ["Développeur Python", "Acme", "75"],
    ["Développeur Python", "Acme", null],
    ["Développeur Python Hf", "Acme", "69"],
  ] as const) {
    assert.notEqual(empreinte(intitule, entreprise, departement), attendue);
  }
});

test("une offre sans entreprise n’a pas d’empreinte", () => {
  for (const entreprise of [null, "", "   "]) {
    assert.equal(empreinte("Développeur Python", entreprise, "69"), null);
  }
});

test("la mieux classée représente son groupe, à sa place dans le classement", () => {
  const offre = (id: string, intitule: string, entreprise: string | null, jour: string) => ({
    id,
    intitule,
    entreprise,
    departement: "69",
    competences_demandees: [],
    salaire_min: null,
    salaire_max: null,
    date_creation: `2026-11-${jour}T09:00:00Z`,
  });
  const groupes = regrouper(
    [
      offre("a", "Développeur Python (H/F)", "Acme", "10"),
      offre("b", "Testeur", "Globex", "15"),
      offre("c", "Développeur Python", "Acme", "20"),
      offre("d", "Testeur", null, "05"),
      offre("e", "Testeur", null, "04"),
    ],
    { competences: [], salaire_min: null, salaire_max: null },
    "2026-11-27T12:00:00Z",
  );
  assert.deepEqual(
    groupes.map((g) => [g.offre.id, g.semblables.map((o) => o.id)]),
    [
      ["c", ["c", "a"]],
      ["b", ["b"]],
      ["d", ["d"]],
      ["e", ["e"]],
    ],
  );
});
