// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Monte la Démo à la place de sa version construite, qui reste si ce
// script ne se charge pas.
import { mount } from "svelte";
import Parcours from "../lib/demo/Parcours.svelte";

const cible = document.querySelector<HTMLElement>("[data-demo]");
if (cible) {
  cible.replaceChildren();
  mount(Parcours, { target: cible, props: { interactif: true } });
}
