<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import {
    aRelancer,
    ajouterNote,
    changerEtat,
    daterEntretien,
    ETATS_DE_CANDIDATURE,
    type Candidature,
    type Etat,
    type EtatDeCandidature,
  } from "#lib/demo/parcours.js";

  let { etat }: { etat: Etat } = $props();

  const notes = $state<Record<string, string>>({});
  const jours = $state<Record<string, string>>({});
  const heures = $state<Record<string, string>>({});

  function noter(c: Candidature) {
    ajouterNote(c, notes[c.id] ?? "");
    notes[c.id] = "";
  }
</script>

<p class="font-semibold">
  {etat.candidatures.length} candidature{etat.candidatures.length > 1 ? "s" : ""}
</p>
<ul aria-label="Mes candidatures" class="mt-3 flex flex-col gap-3">
  {#each etat.candidatures as c (c.id)}
    <li class="carte-essai">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 class="text-lg leading-snug font-bold">{c.entreprise}</h3>
          <p class="text-sm">{c.poste}, {c.canal.toLowerCase()}</p>
          {#if aRelancer(c)}<p class="text-sm font-bold">À relancer, sans réponse depuis {c.sansReponse} jours</p>{/if}
          {#if c.entretien}<p class="text-sm font-bold">Entretien le {c.entretien}</p>{/if}
        </div>
        <label class="champ">
          <span class="sr-only">État de la candidature chez {c.entreprise}</span>
          <select
            value={c.etat}
            onchange={(e) => changerEtat(c, e.currentTarget.value as EtatDeCandidature)}
          >
            {#each ETATS_DE_CANDIDATURE as e (e)}<option>{e}</option>{/each}
          </select>
        </label>
      </div>
      <details class="mt-2">
        <summary class="flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">
          Notes, entretien, historique<span class="sr-only">&nbsp;: {c.entreprise}</span>
        </summary>
        <div class="grid gap-4 pt-2 md:grid-cols-2">
          <div class="flex flex-col items-start gap-2">
            {#each c.notes as note, i (i)}<p class="text-sm">{note}</p>{/each}
            <label class="champ w-full">Ajouter une note<textarea rows="2" bind:value={notes[c.id]}></textarea></label>
            <button type="button" class="bouton" onclick={() => noter(c)}>Ajouter la note</button>
          </div>
          <div class="flex flex-col items-start gap-2">
            <div class="flex flex-wrap gap-2">
              <label class="champ">Entretien le<input type="date" bind:value={jours[c.id]} /></label>
              <label class="champ">À<input type="time" bind:value={heures[c.id]} /></label>
            </div>
            <button type="button" class="bouton" onclick={() => daterEntretien(c, jours[c.id] ?? "", heures[c.id] ?? "")}>
              Enregistrer l’entretien
            </button>
          </div>
        </div>
        {#if c.cvEnvoye}<p class="mt-3 text-sm">CV envoyé&nbsp;: « {c.cvEnvoye.titre} », gardé avec la candidature.</p>{/if}
        <ol aria-label="Historique" class="mt-3 text-sm text-doux">
          {#each c.historique as h, i (i)}<li>{h.etat}, le {h.jour}</li>{/each}
        </ol>
      </details>
    </li>
  {/each}
</ul>
