// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Ce qu'un geste d'une étape de la Démo change pour les suivantes.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  aRelancer,
  ajouterNote,
  candidaterAMiseDeCote,
  candidaterAvecSonCv,
  changerEtat,
  daterEntretien,
  debut,
  preparer,
  reperer,
} from "../../src/lib/demo/parcours.ts";

const OFFRE = { titre: "Développeuse web", entreprise: "Studio Aubépine", lieu: "Lyon" };

test("au départ, une candidature spontanée attend sa relance", () => {
  const etat = debut();
  assert.equal(etat.candidatures.filter(aRelancer).length, 1);
  assert.equal(etat.misesDeCote.length, 0);
});

test("une offre repérée rejoint les mises de côté, puis le suivi", () => {
  const etat = debut();
  const avant = etat.candidatures.length;
  reperer(etat, OFFRE);
  assert.equal(etat.misesDeCote.length, 1);
  assert.equal(etat.candidatures.length, avant);
  candidaterAMiseDeCote(etat, etat.misesDeCote[0]!.id);
  assert.equal(etat.misesDeCote.length, 0);
  assert.equal(etat.candidatures[0]!.entreprise, "Studio Aubépine");
  assert.equal(etat.candidatures[0]!.etat, "Envoyée");
});

test("préparer chez une entreprise crée une seule candidature spontanée", () => {
  const etat = debut();
  const avant = etat.candidatures.length;
  const id = preparer(etat, "Atelier Girouette");
  assert.equal(preparer(etat, "Atelier Girouette"), id);
  assert.equal(etat.candidatures.length, avant + 1);
  assert.equal(etat.candidatures[0]!.etat, "Préparée");
  assert.equal(etat.candidatures[0]!.canal, "Candidature spontanée");
});

test("candidater fige le CV adapté, sans toucher à Mon CV", () => {
  const etat = debut();
  const depart = structuredClone(etat.monCv);
  const id = preparer(etat, "Atelier Girouette");
  const adapte = { ...structuredClone(etat.monCv), titre: "Intégratrice web" };
  adapte.experiences = adapte.experiences.slice(1);
  candidaterAvecSonCv(etat, id, adapte);
  adapte.titre = "Autre chose";
  const c = etat.candidatures.find((c) => c.id === id)!;
  assert.equal(c.etat, "Envoyée");
  assert.equal(c.cvEnvoye!.titre, "Intégratrice web");
  assert.deepEqual(etat.monCv, depart);
});

test("chaque changement d’état reste à l’historique, notes et entretien aussi", () => {
  const etat = debut();
  const c = etat.candidatures[0]!;
  const avant = c.historique.length;
  changerEtat(c, "En entretien");
  changerEtat(c, "En entretien");
  assert.equal(c.historique.length, avant + 1);
  assert.equal(c.historique[0]!.etat, "En entretien");
  ajouterNote(c, "  ");
  ajouterNote(c, " Préparer deux exemples. ");
  assert.deepEqual(c.notes.slice(-1), ["Préparer deux exemples."]);
  daterEntretien(c, "2026-12-07", "14:00");
  assert.equal(c.entretien, "7 décembre à 14 h 00");
  // Dater un entretien ne change pas l'état.
  assert.equal(c.etat, "En entretien");
});
