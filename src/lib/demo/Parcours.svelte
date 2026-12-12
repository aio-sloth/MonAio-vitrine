<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // La Démo : une personne fictive, cinq gestes essayés du produit, un seul
  // suivi. Chaque étape reprend le besoin dit sur l'Accueil. Rendu à la
  // construction (tout se lit à la suite), puis monté par
  // `src/scene/demo.ts`, qui montre une étape à la fois.
  import { tick } from "svelte";
  import { ETAPES } from "#lib/accueil/etapes.js";
  import EtapeAilleurs from "#lib/demo/EtapeAilleurs.svelte";
  import EtapeCv from "#lib/demo/EtapeCv.svelte";
  import EtapeEntreprises from "#lib/demo/EtapeEntreprises.svelte";
  import EtapeOffres from "#lib/demo/EtapeOffres.svelte";
  import EtapeSuivi from "#lib/demo/EtapeSuivi.svelte";
  import { debut } from "#lib/demo/parcours.js";

  let { interactif = false }: { interactif?: boolean } = $props();

  // Le rang dans la liste de l'Accueil, et ce qu'on peut faire ici.
  const PARCOURS = [
    { court: "Offres", etape: ETAPES[2]!, geste: "Cochez vos compétences et réglez le profil : l’ordre et les raisons changent." },
    { court: "Offre vue ailleurs", etape: ETAPES[3]!, geste: "Enregistrez une offre trouvée sur un autre site, puis dites que vous avez candidaté." },
    { court: "Entreprises", etape: ETAPES[4]!, geste: "Choisissez une entreprise et préparez une candidature spontanée." },
    { court: "CV", etape: ETAPES[1]!, geste: "Retouchez votre CV pour cette candidature, puis dites que vous avez candidaté." },
    { court: "Suivi", etape: ETAPES[0]!, geste: "Changez un état, ajoutez une note, datez un entretien." },
  ];

  const etat = $state(debut());
  let courante = $state(0);
  let calme = $state(false);
  const titres: HTMLElement[] = [];

  $effect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const lire = () => (calme = media.matches);
    lire();
    media.addEventListener("change", lire);
    return () => media.removeEventListener("change", lire);
  });

  async function aller(i: number) {
    courante = i;
    await tick();
    titres[i]?.focus();
  }
</script>

{#if interactif}
  <nav aria-label="Étapes de la démo" class="mt-6">
    <ol class="flex flex-wrap gap-2">
      {#each PARCOURS as p, i (p.court)}
        <li>
          <button
            type="button"
            aria-current={courante === i ? "step" : undefined}
            class="min-h-11 cursor-pointer rounded-full border border-soft/60 px-4 text-sm font-semibold aria-[current=step]:border-surface aria-[current=step]:bg-surface aria-[current=step]:text-ink"
            onclick={() => aller(i)}>{i + 1}. {p.court}</button
          >
        </li>
      {/each}
    </ol>
  </nav>
{/if}

{#each PARCOURS as p, i (p.court)}
  <section aria-labelledby="etape-{i}" hidden={interactif && courante !== i} class="mt-8">
    <h2 bind:this={titres[i]} id="etape-{i}" tabindex="-1" class="text-2xl leading-tight md:text-3xl">{p.etape.nom}</h2>
    <p class="mt-2 max-w-2xl text-soft">{p.etape.situation}</p>
    <p class="mt-2 max-w-2xl text-lg">{interactif ? p.geste : p.etape.fait}</p>
    {#if interactif || i === 0}
      <div class="essai mt-4">
        {#if i === 0}<EtapeOffres {interactif} {calme} />
        {:else if i === 1}<EtapeAilleurs {etat} />
        {:else if i === 2}<EtapeEntreprises {etat} adapter={() => aller(3)} />
        {:else if i === 3}<EtapeCv {etat} />
        {:else}<EtapeSuivi {etat} />{/if}
      </div>
    {/if}
    {#if interactif}
      <div class="mt-4 flex flex-wrap gap-3">
        {#if i > 0}
          <button type="button" class="min-h-11 cursor-pointer rounded-control border border-soft/60 px-4 font-semibold" onclick={() => aller(i - 1)}>Étape précédente</button>
        {/if}
        {#if i < PARCOURS.length - 1}
          <button type="button" class="min-h-11 cursor-pointer rounded-control border border-surface px-4 font-semibold" onclick={() => aller(i + 1)}>Étape suivante&nbsp;: {PARCOURS[i + 1]!.court}</button>
        {/if}
      </div>
    {/if}
  </section>
{/each}
