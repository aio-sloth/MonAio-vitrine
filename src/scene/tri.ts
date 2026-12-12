// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les réglages de la page Démo. Sans ce script, la page montre la liste
// triée pour le profil fictif, offres semblables réunies. Avec lui, les
// réglages apparaissent, la liste se reclasse, et le regroupement se joue
// une fois quand le visiteur arrive à la liste. Animations réduites : mêmes
// résultats, sans mouvement.
import { ordonner, type ProfilAClasser } from "../lib/classement/classement.ts";
import {
  carte,
  cartesReunies,
  euros,
  OFFRES,
  PROFIL,
  REFERENCE,
  SALAIRE_AUCUN,
} from "../lib/classement/demo.ts";
import { cleDeGroupe, regrouper } from "../lib/classement/empreinte.ts";

const liste = document.querySelector<HTMLOListElement>("[data-tri-liste]");
const reglages = document.querySelector<HTMLElement>("[data-tri-reglages]");

if (liste && reglages) {
  const q = <E extends HTMLElement>(nom: string) => document.querySelector<E>(`[data-tri-${nom}]`)!;
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const glisse = { duration: 450, easing: "cubic-bezier(.33,1,.68,1)" };
  const coches = [...reglages.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const salaire = q<HTMLInputElement>("salaire");
  const annees = q<HTMLInputElement>("annees");
  const revoir = q<HTMLButtonElement>("revoir");
  const modele = liste.firstElementChild!.cloneNode(true) as HTMLLIElement;
  const noeuds = new Map(
    [...liste.querySelectorAll<HTMLLIElement>("li[data-cle]")].map((li) => [li.dataset.cle!, li]),
  );

  let profil: ProfilAClasser = PROFIL;
  let reunies = true;
  let attente: number | undefined;
  let absorption: Animation[] = [];
  let guet: IntersectionObserver | undefined;

  // Sans regroupement, la mieux classée d'un groupe garde la carte du
  // groupe, les autres ont la leur.
  function cartes() {
    if (reunies) return cartesReunies(profil);
    const vus = new Set<string>();
    return ordonner(OFFRES, profil, REFERENCE).map(({ offre, classement }) => {
      const commun = cleDeGroupe(offre);
      const cle = vus.has(commun) ? offre.id : commun;
      vus.add(commun);
      return { cle, ...carte(offre, classement, [offre]) };
    });
  }

  function remplir(li: HTMLLIElement, c: ReturnType<typeof cartes>[number]) {
    const poser = (nom: string, texte: string) => {
      const el = li.querySelector<HTMLElement>(`[data-${nom}]`)!;
      el.textContent = texte;
      el.hidden = !texte;
    };
    li.dataset.cle = c.cle;
    poser("titre", c.titre);
    poser("qui", c.qui);
    poser("quoi", c.quoi);
    poser("semblables", c.semblables);
    li.querySelector("[data-raisons]")!.replaceChildren(
      ...c.raisons.map((raison) => {
        const ligne = document.createElement("li");
        ligne.textContent = raison;
        return ligne;
      }),
    );
  }

  /** Pose les cartes dans l'ordre ; avec `bouge`, chacune glisse depuis sa
   * place précédente. */
  function rendre(bouge: boolean) {
    const avant = new Map(
      [...liste!.children].map((li) => [li as HTMLElement, li.getBoundingClientRect().top]),
    );
    liste!.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    const restent = cartes().map((c) => {
      const li = noeuds.get(c.cle) ?? (modele.cloneNode(true) as HTMLLIElement);
      noeuds.set(c.cle, li);
      remplir(li, c);
      return li;
    });
    liste!.replaceChildren(...restent);
    if (!bouge || calme.matches) return;
    for (const li of restent) {
      const y = avant.get(li);
      if (y === undefined) li.animate([{ opacity: 0 }, { opacity: 1 }], glisse);
      else {
        const dy = y - li.getBoundingClientRect().top;
        if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], glisse);
      }
    }
  }

  const enTete = () => {
    const [{ offre }] = ordonner(OFFRES, profil, REFERENCE);
    return `En tête\u00a0: ${offre.intitule}, ${offre.lieu}.`;
  };

  function arreter() {
    guet?.disconnect();
    clearTimeout(attente);
    absorption.forEach((a) => a.cancel());
    absorption = [];
  }

  // Les offres absorbées glissent sur celle qui représente leur groupe,
  // puis la liste se resserre.
  function fusionner() {
    const finir = () => {
      reunies = true;
      rendre(true);
    };
    absorption = [];
    for (const { cle, semblables } of regrouper(OFFRES, profil, REFERENCE)) {
      const cible = noeuds.get(cle)!.getBoundingClientRect().top;
      for (const autre of semblables.slice(1)) {
        const li = noeuds.get(autre.id);
        if (!li?.isConnected) continue;
        const dy = cible - li.getBoundingClientRect().top;
        absorption.push(
          li.animate(
            [
              { transform: "none", opacity: 1 },
              { transform: `translateY(${dy}px) scale(.97)`, opacity: 0 },
            ],
            { ...glisse, duration: 700, fill: "forwards" },
          ),
        );
      }
    }
    // Un réglage pendant le mouvement l'annule : la promesse est alors rejetée.
    Promise.all(absorption.map((a) => a.finished)).then(finir, () => {});
  }

  /** Sépare les offres semblables, puis les réunit sous les yeux. */
  function jouer() {
    arreter();
    reunies = false;
    rendre(true);
    attente = window.setTimeout(fusionner, 1400);
  }

  function lire() {
    const minimum = Number(salaire.value);
    profil = {
      competences: coches.filter((c) => c.checked).map((c) => c.value),
      salaire_min: minimum === SALAIRE_AUCUN ? null : minimum,
      salaire_max: null,
      annees_d_experience: Number(annees.value),
    };
  }

  function direReglages() {
    const minimum = Number(salaire.value);
    const texteSalaire = minimum === SALAIRE_AUCUN ? "aucun" : `${euros(minimum)} par an`;
    const n = Number(annees.value);
    const texteAnnees = `${n} an${n > 1 ? "s" : ""}`;
    q("salaire-dit").textContent = texteSalaire;
    q("annees-dit").textContent = texteAnnees;
    salaire.setAttribute("aria-valuetext", texteSalaire);
    annees.setAttribute("aria-valuetext", texteAnnees);
  }

  function regler(annoncer: boolean) {
    arreter();
    lire();
    direReglages();
    reunies = true;
    rendre(true);
    q("bandeau").textContent = enTete();
    if (annoncer) q("annonce").textContent = enTete();
  }

  // Le navigateur peut rendre les réglages d'avant un retour en arrière.
  lire();
  direReglages();
  q("bandeau").textContent = enTete();
  reglages.hidden = false;
  q("profil").hidden = true;
  reglages.addEventListener("input", () => regler(true));
  revoir.addEventListener("click", jouer);
  revoir.hidden = calme.matches;

  // Le regroupement se joue quand le premier intitulé arrive dans le haut
  // de l'écran. Un intitulé, pas la carte : elle peut dépasser l'écran.
  if (!calme.matches) {
    guet = new IntersectionObserver(
      ([entree]) => {
        if (entree?.isIntersecting) jouer();
      },
      { threshold: 1, rootMargin: "0px 0px -35% 0px" },
    );
    guet.observe(liste.querySelector("[data-titre]")!);
  }
  calme.addEventListener("change", () => {
    revoir.hidden = calme.matches;
    if (calme.matches) regler(false);
  });
}
