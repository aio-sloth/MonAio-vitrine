<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Mon CV ne bouge pas : on en retouche une copie, propre à la candidature.
  import { candidaterAvecSonCv, ENTREPRISES, preparer, type Cv, type Etat } from "#lib/demo/parcours.js";

  let { etat }: { etat: Etat } = $props();

  const cible = $derived(etat.candidatures.find((c) => c.etat === "Préparée"));
  const envoyees = $derived(etat.candidatures.filter((c) => c.cvEnvoye));
  const copie = () => JSON.parse(JSON.stringify(etat.monCv)) as Cv;
  let adapte = $state(copie());
  let dernier = $state("");
  const envoyee = $derived(envoyees.find((c) => c.id === dernier));

  function monter(i: number) {
    const e = adapte.experiences;
    [e[i - 1], e[i]] = [e[i]!, e[i - 1]!];
  }

  function candidater() {
    if (!cible) return;
    dernier = cible.id;
    candidaterAvecSonCv(etat, cible.id, adapte);
    adapte = copie();
  }
</script>

{#snippet feuille(cv: Cv, nom: string)}
  <div role="group" aria-label={nom} class="carte-essai">
    <p class="font-bold">Camille Exemple</p>
    <p class="text-lg font-bold">{cv.titre}</p>
    <ul class="mt-2 flex flex-col gap-1 text-sm">
      {#each cv.experiences.filter((e) => e.montree) as e (e.id)}
        <li><b>{e.intitule}</b>, {e.periode}</li>
      {/each}
    </ul>
    <p class="mt-2 text-sm">{cv.competences.filter((c) => c.montree).map((c) => c.nom).join(", ")}</p>
  </div>
{/snippet}

{#if envoyee}
  <p role="status" class="font-semibold">
    CV envoyé à {envoyee.entreprise}. Cette version est gardée avec la candidature, et votre CV de départ n’a pas changé.
  </p>
  <div class="mt-3 grid gap-4 md:grid-cols-2">
    <div>
      <h3 class="mb-2 font-bold">Version envoyée</h3>
      {@render feuille(envoyee.cvEnvoye!, "Version envoyée")}
    </div>
    <div>
      <h3 class="mb-2 font-bold">Mon CV</h3>
      {@render feuille(etat.monCv, "Mon CV")}
    </div>
  </div>
{/if}

{#if cible}
  <p class="mt-4 first:mt-0">
    Pour la candidature préparée chez <b>{cible.entreprise}</b>. Vos retouches ne valent que pour elle.
  </p>
  <div class="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
    <div class="flex flex-col gap-4">
      <label class="champ">Titre affiché sous votre nom<input type="text" bind:value={adapte.titre} /></label>
      <fieldset>
        <legend class="font-semibold">Expériences</legend>
        <ul class="mt-2 flex flex-col gap-2">
          {#each adapte.experiences as e, i (e.id)}
            <li class="flex flex-wrap items-center justify-between gap-2">
              <label class="flex min-h-11 flex-1 items-center gap-2">
                <input type="checkbox" class="size-5 accent-ink" bind:checked={e.montree} />
                <span>{e.intitule}</span>
              </label>
              {#if i > 0}
                <button type="button" class="bouton" aria-label="Monter : {e.intitule}" onclick={() => monter(i)}>Monter</button>
              {/if}
            </li>
          {/each}
        </ul>
      </fieldset>
      <fieldset>
        <legend class="font-semibold">Compétences à montrer</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each adapte.competences as c (c.nom)}
            <label class="puce-essai"><input type="checkbox" bind:checked={c.montree} />{c.nom}</label>
          {/each}
        </div>
      </fieldset>
    </div>
    <div class="flex flex-col items-start gap-3">
      <h3 class="font-bold">Aperçu du CV adapté</h3>
      <div class="w-full">{@render feuille(adapte, "Aperçu du CV adapté")}</div>
      <button type="button" class="bouton-plein" onclick={candidater}>J’ai candidaté</button>
      <p class="text-sm text-doux">Ce geste fige le CV tel que vous l’avez envoyé.</p>
    </div>
  </div>
{:else if !envoyee}
  <p>Aucune candidature n’attend son CV.</p>
  <button type="button" class="bouton-plein mt-3" onclick={() => preparer(etat, ENTREPRISES[0]!.nom)}>
    Préparer une candidature chez {ENTREPRISES[0]!.nom}
  </button>
{/if}
