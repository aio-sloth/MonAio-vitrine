<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import Aio from "#lib/Aio.svelte";
  import Besoin from "#lib/accueil/Besoin.svelte";
  import Avancement from "#lib/accueil/Avancement.svelte";
  import Contacter from "#lib/Contacter.svelte";
  import { CANDIDATURES } from "#lib/accueil/candidatures.js";

  const COURONNE = [
    ["Suivi des candidatures", "Un seul suivi, à la place du tableur qui n’en finit pas."],
    ["CV modulable", "Ajusté pour chaque candidature, et la version envoyée est gardée."],
    ["Offres réunies", "Celles que MonAïo trouve, et celles vues ailleurs que vous ajoutez."],
    ["Annuaire des entreprises", "Repérez celles qui recrutent probablement sur vos postes, et candidatez spontanément."],
    ["Événements professionnels", "Entretiens prévus, forums emploi, meetups et conférences, ajoutés dans un même calendrier relié à votre agenda."],
  ];
  const rangee = "border-b border-ink/10 px-4 py-3 last:border-b-0 md:px-5";
  const texteSecondaire = "text-sm text-ink/75";
  const pastille = "rounded-full border border-ink/25 px-3 py-0.5 text-sm font-semibold";
</script>

<svelte:head>
  <title>MonAïo&nbsp;: toute votre recherche d’emploi au même endroit</title>
  <meta
    name="description"
    content="Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. En développement."
  />
  <!-- La 3D : un script du site, chargé après le texte. Sans lui, la page
       reste la version en texte. -->
  {@html '<script type="module" src="/scene/amorce.js"></scr' + "ipt>"}
  <!-- Les fiches de la barre d'avancement : un second script du site. -->
  {@html '<script type="module" src="/scene/fiche.js"></scr' + "ipt>"}
</svelte:head>

<div class="toile-scene" aria-hidden="true"><canvas data-toile></canvas></div>
<p class="repere-scene" data-repere aria-hidden="true">
  Faites défiler. Les personnes et les entreprises sont fictives.
</p>

<!-- Avec la 3D : ce que dit la couronne, et la mention qui reste en haut. -->
<p class="mention-scene" data-mention>En développement&nbsp;: tout n’est pas encore prêt, le détail est plus bas.</p>
<ol class="couronne-scene">
  {#each COURONNE as [titre, phrase] (titre)}
    <li data-cran>
      <p class="titre">{titre}</p>
      <p class="phrase">{phrase}</p>
    </li>
  {/each}
</ol>

<!-- Le premier écran remplit la fenêtre et laisse voir qu'une suite vient. -->
<div data-texte="accueil" class="texte-scene grid min-h-[calc(100svh-13rem)] content-center items-center gap-8 py-4 min-[56.25rem]:grid-cols-[minmax(0,6fr)_minmax(0,4fr)]">
  <div data-bloc class="flex max-w-2xl flex-col items-start gap-4 md:gap-6">
    <h1 class="text-[clamp(1.75rem,4vw,3.75rem)] leading-[1.06]">
      Offres, candidatures, CV, entreprises&nbsp;: toute votre recherche d’emploi au même endroit.
    </h1>
    <p class="max-w-[32em] text-base text-soft md:text-xl">
      Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. Les données
      du candidat ne sont pas vendues.
    </p>
    <Contacter />
    <p class="text-sm text-soft">
      <span class="block">En développement. Logiciel libre indépendant.</span>
      <span class="block">Le code n’est pas encore public.</span>
    </p>
  </div>
  <!-- La place de la scène à venir, dans le halo. -->
  <Aio class="aio-fixe w-32 justify-self-center min-[56.25rem]:w-[min(100%,18rem)]" />
</div>

<section aria-labelledby="besoins-titre" class="besoins border-t border-surface/15 pt-12 md:pt-20">
  <div data-texte="dispersion" class="texte-scene">
    <div data-bloc>
      <h2 id="besoins-titre" class="text-3xl leading-tight md:text-4xl">Ce que MonAïo réunit</h2>
      <p class="mt-4 max-w-2xl text-lg text-soft">
        Chercher un emploi oblige à jongler entre un tableur, des sites d’offres, des versions de CV, des
        e-mails et un agenda, et cette dispersion fatigue. Les personnes, les offres et les entreprises
        des exemples sont fictives.
      </p>
    </div>
  </div>

  <Besoin
    id="suivi"
    scene
    titre="Le suivi des candidatures"
    desordre="Le tableur prend du retard. La date d’un entretien est restée dans un e-mail."
    legende="quatre candidatures dans le même suivi"
  >
    <p data-moment="rangement">
      Vos candidatures tiennent dans un seul suivi, qu’elles viennent d’un site d’offres, d’une page
      carrière, d’un e-mail ou d’une rencontre. Une candidature faite hors de MonAïo s’ajoute à la main.
    </p>
    <p data-moment="suivi">
      Chacune garde son état, son historique daté et vos notes. Un entretien prend une date. Une
      candidature spontanée restée sans réponse passe dans les relances à faire au bout de 7 jours.
    </p>
    {#snippet exemple()}
      <ul>
        {#each CANDIDATURES as c (c.entreprise)}
          <li class={rangee}>
            <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <span class="font-bold">{c.poste}</span>
              <span class={pastille}>{c.etat}</span>
            </div>
            <p class={texteSecondaire}>{c.entreprise}. {c.canal}.</p>
            <p class="text-sm font-semibold">{c.suite}</p>
            {#if c.note}<p class={texteSecondaire}>{c.note}</p>{/if}
          </li>
        {/each}
      </ul>
    {/snippet}
  </Besoin>

  <!-- La course de la scène : vide, et sans hauteur dans la version en texte. -->
  <div class="piste-scene" data-piste></div>
</section>

<Avancement />

<!-- La fiche d'une étape, ouverte par script au premier plan. -->
<dialog class="fiche" data-fiche aria-labelledby="fiche-titre">
  <button type="button" class="croix" data-fermer aria-label="Fermer">
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15" /></svg>
  </button>
  <div class="dedans" data-dedans></div>
</dialog>
