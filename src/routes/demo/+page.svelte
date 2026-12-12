<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { VERSION_ORIGINE } from "#lib/classement/classement.js";
  import {
    cartesReunies,
    COMPETENCES,
    direProfil,
    PROFIL,
    SALAIRE_AUCUN,
    SALAIRE_LE_PLUS_HAUT,
  } from "#lib/classement/demo.js";
  import { ADRESSE } from "#lib/contact.js";

  // Calculé à la construction : la liste triée est dans le HTML reçu.
  const groupes = cartesReunies(PROFIL);
</script>

<svelte:head>
  <title>Démo&nbsp;: MonAïo</title>
  <meta name="description" content="Le tri d’offres de MonAïo, sur des offres fictives, avec ses raisons." />
  <!-- Les réglages du tri : un script du site. Sans lui, la liste se lit. -->
  {@html '<script type="module" src="/scene/tri.js"></scr' + "ipt>"}
</svelte:head>

<article class="py-8">
  <h1 class="text-[clamp(2rem,4vw,3rem)] leading-tight">Démo</h1>
  <p class="mt-4 max-w-2xl text-lg text-soft">
    Huit offres fictives, triées pour un profil fictif. La page montre l’ordre et les raisons, sans
    note. Rien n’est enregistré.
  </p>

  <div class="mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
    <section aria-labelledby="profil-titre" class="self-start lg:sticky lg:top-4">
      <h2 id="profil-titre" class="text-2xl leading-tight">Le profil</h2>
      <p data-tri-profil class="mt-2 text-surface">{direProfil(PROFIL)}.</p>

      <div data-tri-reglages hidden class="mt-4">
        <fieldset class="min-w-0">
          <legend class="font-semibold">Vos compétences</legend>
          <div class="mt-2 flex flex-wrap gap-2">
            {#each COMPETENCES as competence (competence)}
              <label
                class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-soft/60 px-4 text-sm font-semibold has-checked:border-surface has-checked:bg-surface has-checked:text-ink"
              >
                <input
                  type="checkbox"
                  value={competence}
                  checked={PROFIL.competences.includes(competence)}
                  class="size-4 scroll-mb-24 accent-ink"
                />{competence}
              </label>
            {/each}
          </div>
        </fieldset>
        <label class="mt-4 block">
          <span>Salaire minimum&nbsp;: <b data-tri-salaire-dit></b></span>
          <input
            data-tri-salaire
            type="range"
            min={SALAIRE_AUCUN}
            max={SALAIRE_LE_PLUS_HAUT}
            step="1000"
            value={PROFIL.salaire_min}
            class="block h-11 w-full scroll-mb-24 accent-surface"
          />
        </label>
        <label class="mt-2 block">
          <span>Votre expérience&nbsp;: <b data-tri-annees-dit></b></span>
          <input
            data-tri-annees
            type="range"
            min="0"
            max="8"
            value={PROFIL.annees_d_experience}
            class="block h-11 w-full scroll-mb-24 accent-surface"
          />
        </label>
        <p
          data-tri-bandeau
          aria-hidden="true"
          class="sticky bottom-2 z-10 mt-3 rounded-control bg-surface px-4 py-3 text-sm font-semibold text-ink shadow-lg lg:hidden"
        ></p>
      </div>
      <p data-tri-annonce role="status" class="sr-only"></p>
    </section>

    <section aria-labelledby="liste-titre">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 id="liste-titre" class="text-2xl leading-tight">Les offres, dans l’ordre</h2>
        <button
          data-tri-revoir
          type="button"
          hidden
          class="min-h-11 cursor-pointer rounded-full border border-soft/60 px-4 text-sm font-semibold"
          >Revoir le regroupement</button
        >
      </div>
      <ol
        data-tri-liste
        aria-label="Offres triées"
        class="mt-4 flex list-decimal flex-col gap-4 pl-7 marker:font-bold marker:text-soft"
      >
        {#each groupes as g (g.cle)}
          <li data-cle={g.cle} class="pl-2">
            <h3 data-titre class="text-xl leading-snug font-bold">{g.titre}</h3>
            <p data-qui class="text-soft">{g.qui}</p>
            <p data-quoi class="text-sm text-soft">{g.quoi}</p>
            <ul data-raisons class="mt-2 flex flex-col gap-1 text-surface">
              {#each g.raisons as raison, i (i)}
                <li>{raison}</li>
              {/each}
            </ul>
            <p data-semblables hidden={!g.semblables} class="mt-2 text-sm text-soft">{g.semblables}</p>
          </li>
        {/each}
      </ol>
      <p class="mt-6 text-sm text-soft">
        Les critères, du plus lourd au moins lourd&nbsp;: les compétences, l’expérience demandée, l’âge
        de l’offre, le salaire. Une offre de plus de 60 jours descend. MonAïo réunit les offres de même
        intitulé, de même entreprise et de même département&nbsp;; il peut en manquer.
      </p>
      <p class="mt-3 text-sm text-soft">
        Offres, entreprises et salaires inventés. Ce tri copie celui de MonAïo, sans changement.
        Version d’origine du classement&nbsp;: {VERSION_ORIGINE}.
      </p>
    </section>
  </div>

  <section aria-labelledby="instance-titre" class="mt-10">
    <h2 id="instance-titre" class="text-2xl leading-tight">Essayer sur une instance</h2>
    <p class="mt-2 text-lg text-surface">Instance d’essai sur demande&nbsp;: prévue.</p>
    <p class="mt-1 text-soft">
      Pour en parler, écrivez à
      <a class="inline-flex min-h-11 items-center underline underline-offset-4" href="mailto:{ADRESSE}"
        >{ADRESSE}</a
      >.
    </p>
  </section>
</article>
