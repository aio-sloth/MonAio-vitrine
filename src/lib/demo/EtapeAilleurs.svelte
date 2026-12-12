<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { candidaterAMiseDeCote, reperer, type Etat } from "#lib/demo/parcours.js";

  let { etat }: { etat: Etat } = $props();

  let issue = $state("reperer");
  let lien = $state("https://example.org/offres/42");
  let titre = $state("Intégratrice web");
  let entreprise = $state("Studio Aubépine");
  let lieu = $state("Lyon");
  let message = $state("");

  function enregistrer() {
    if (!titre.trim() || !entreprise.trim()) {
      message = "Indiquez le titre et l’entreprise.";
      return;
    }
    reperer(etat, { titre: titre.trim(), entreprise: entreprise.trim(), lieu: lieu.trim() });
    if (issue === "candidate") {
      candidaterAMiseDeCote(etat, etat.misesDeCote.at(-1)!.id);
      message = "Votre candidature est dans le suivi.";
    } else message = "L’offre est dans vos mises de côté.";
  }

  function candidater(id: string) {
    candidaterAMiseDeCote(etat, id);
    message = "Votre candidature est dans le suivi.";
  }
</script>

<div class="grid gap-6 lg:grid-cols-2 lg:gap-10">
  <div class="flex flex-col gap-3">
    <fieldset>
      <legend class="font-semibold">Que voulez-vous faire de cette offre&nbsp;?</legend>
      <div class="mt-2 flex flex-wrap gap-2">
        <label class="puce-essai"><input type="radio" value="reperer" bind:group={issue} />Repérer</label>
        <label class="puce-essai"><input type="radio" value="candidate" bind:group={issue} />J’ai candidaté</label>
      </div>
    </fieldset>
    <label class="champ">Lien de l’offre<input type="url" bind:value={lien} /></label>
    <label class="champ">Titre de l’offre<input type="text" bind:value={titre} /></label>
    <label class="champ">Entreprise<input type="text" bind:value={entreprise} /></label>
    <label class="champ">Lieu (facultatif)<input type="text" bind:value={lieu} /></label>
    <p class="text-sm text-doux">MonAïo garde le titre, l’entreprise, le lieu et le lien, jamais le texte de l’offre.</p>
    <button type="button" class="bouton-plein self-start" onclick={enregistrer}>
      {issue === "candidate" ? "Enregistrer ma candidature" : "Repérer cette offre"}
    </button>
    <p role="status" class="font-semibold">{message}</p>
  </div>

  <div>
    <h3 class="text-lg font-bold">Mes mises de côté</h3>
    {#if etat.misesDeCote.length === 0}
      <p class="mt-2 text-doux">Aucune pour l’instant.</p>
    {/if}
    <ul aria-label="Mes mises de côté" class="mt-2 flex flex-col gap-3">
      {#each etat.misesDeCote as m (m.id)}
        <li class="carte-essai flex flex-wrap items-center justify-between gap-3">
          <span>
            <b class="block">{m.titre}</b>
            <span class="text-sm">{[m.entreprise, m.lieu].filter(Boolean).join(", ")}</span>
          </span>
          <button type="button" class="bouton" aria-label="J’ai candidaté : {m.titre}" onclick={() => candidater(m.id)}>
            J’ai candidaté
          </button>
        </li>
      {/each}
    </ul>
  </div>
</div>
