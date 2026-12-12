<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Le tri, ses raisons et ses offres semblables. Sans script, la liste
  // triée pour le profil fictif se lit, semblables réunies.
  import { flip } from "svelte/animate";
  import { fade, fly } from "svelte/transition";
  import { VERSION_ORIGINE } from "#lib/classement/classement.js";
  import {
    cartesReunies,
    cartesSeparees,
    COMPETENCES,
    direProfil,
    euros,
    PROFIL,
    SALAIRE_AUCUN,
    SALAIRE_LE_PLUS_HAUT,
  } from "#lib/classement/demo.js";

  let { interactif, calme }: { interactif: boolean; calme: boolean } = $props();

  let competences = $state([...PROFIL.competences]);
  let salaire = $state(PROFIL.salaire_min ?? SALAIRE_AUCUN);
  let annees = $state(PROFIL.annees_d_experience ?? 0);
  let reunies = $state(true);
  let annonce = $state("");

  const profil = $derived({
    competences,
    salaire_min: salaire === SALAIRE_AUCUN ? null : salaire,
    salaire_max: null,
    annees_d_experience: annees,
  });
  const cartes = $derived(reunies ? cartesReunies(profil) : cartesSeparees(profil));
  const enTete = $derived(`En tête : ${cartes[0]!.titre}, ${cartes[0]!.qui.split(" · ")[1]}.`);
  const duree = $derived(calme ? 0 : 450);
  const texteSalaire = $derived(salaire === SALAIRE_AUCUN ? "aucun" : `${euros(salaire)} par an`);
  const texteAnnees = $derived(`${annees} an${annees > 1 ? "s" : ""}`);

  let attente: ReturnType<typeof setTimeout> | undefined;
  let guet: IntersectionObserver | undefined;

  /** Sépare les offres semblables, puis les réunit sous les yeux. */
  function jouer() {
    guet?.disconnect();
    clearTimeout(attente);
    reunies = false;
    attente = setTimeout(() => (reunies = true), 1400);
  }

  function regler() {
    guet?.disconnect();
    clearTimeout(attente);
    reunies = true;
    // Après le calcul du nouvel ordre.
    queueMicrotask(() => (annonce = enTete));
  }

  // Le regroupement se joue quand la liste arrive dans le haut de l'écran.
  function guetter(liste: HTMLElement) {
    if (!interactif || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    guet = new IntersectionObserver(
      ([entree]) => {
        if (entree?.isIntersecting) jouer();
      },
      { threshold: 1, rootMargin: "0px 0px -35% 0px" },
    );
    const titre = liste.querySelector("h3");
    if (titre) guet.observe(titre);
    return () => {
      guet?.disconnect();
      clearTimeout(attente);
    };
  }
</script>

<div class="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
  <div class="self-start lg:sticky lg:top-4">
    {#if interactif}
      <fieldset class="min-w-0">
        <legend class="font-semibold">Vos compétences</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each COMPETENCES as competence (competence)}
            <label class="puce-essai">
              <input type="checkbox" value={competence} bind:group={competences} onchange={regler} />{competence}
            </label>
          {/each}
        </div>
      </fieldset>
      <label class="mt-4 block">
        <span>Salaire minimum&nbsp;: <b>{texteSalaire}</b></span>
        <input
          type="range"
          min={SALAIRE_AUCUN}
          max={SALAIRE_LE_PLUS_HAUT}
          step="1000"
          bind:value={salaire}
          oninput={regler}
          aria-valuetext={texteSalaire}
          class="block h-11 w-full scroll-mb-24 accent-ink"
        />
      </label>
      <label class="mt-2 block">
        <span>Votre expérience&nbsp;: <b>{texteAnnees}</b></span>
        <input
          type="range"
          min="0"
          max="8"
          bind:value={annees}
          oninput={regler}
          aria-valuetext={texteAnnees}
          class="block h-11 w-full scroll-mb-24 accent-ink"
        />
      </label>
      <p
        aria-hidden="true"
        class="sticky bottom-2 z-10 mt-3 rounded-control bg-ink px-4 py-3 text-sm font-semibold text-surface shadow-lg lg:hidden"
      >
        {enTete}
      </p>
      <p role="status" class="sr-only">{annonce}</p>
    {:else}
      <p>{direProfil(PROFIL)}.</p>
    {/if}
  </div>

  <div>
    {#if interactif && !calme}
      <button type="button" class="bouton mb-3" onclick={jouer}>Revoir le regroupement</button>
    {/if}
    <ol aria-label="Offres triées" class="flex flex-col gap-3" {@attach guetter}>
      {#each cartes as c (c.cle)}
        <li class="carte-essai" animate:flip={{ duration: duree }} in:fade={{ duration: duree }} out:fly={{ y: -60, duration: duree }}>
          <h3 class="text-lg leading-snug font-bold">{c.titre}</h3>
          <p class="text-sm">{c.qui}</p>
          <p class="text-sm text-doux">{c.quoi}</p>
          <ul class="mt-2 flex flex-col gap-0.5 text-sm font-semibold">
            {#each c.raisons as raison, i (i)}
              <li>{raison}</li>
            {/each}
          </ul>
          {#if c.semblables}<p class="mt-2 text-sm text-doux">{c.semblables}</p>{/if}
        </li>
      {/each}
    </ol>
    <p class="mt-4 text-sm text-doux">
      Les critères, du plus lourd au moins lourd&nbsp;: les compétences, l’expérience demandée, l’âge de
      l’offre, le salaire. Une offre de plus de 60 jours descend. MonAïo réunit les offres de même
      intitulé, de même entreprise et de même département&nbsp;; il peut en manquer.
    </p>
    <p class="mt-2 text-sm text-doux">
      Offres, entreprises et salaires inventés. Ce tri copie celui de MonAïo, sans changement. Version d’origine du classement&nbsp;: {VERSION_ORIGINE}.
    </p>
  </div>
</div>
