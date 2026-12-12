<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { ENTREPRISES, preparer, type Etat } from "#lib/demo/parcours.js";

  let { etat, adapter }: { etat: Etat; adapter: () => void } = $props();

  let choisie = $state("");
  let objet = $state("");
  let message = $state("");

  function choisir(nom: string) {
    preparer(etat, nom);
    choisie = nom;
    objet = `Candidature spontanée : ${etat.monCv.titre}`;
    message = `Bonjour,\n\nJe cherche un poste en développement web et ${nom} m’intéresse.\n\nCordialement`;
  }
</script>

<p class="text-doux">
  Postes visés&nbsp;: développement web. Zone&nbsp;: Lyon et alentours. De la plus probable à la moins probable,
  d’après leurs embauches passées.
</p>
<ul aria-label="Entreprises à potentiel d’embauche" class="mt-3 flex flex-col gap-3">
  {#each ENTREPRISES as e (e.nom)}
    <li class="carte-essai flex flex-wrap items-center justify-between gap-3">
      <span>
        <b class="block">{e.nom}</b>
        <span class="block text-sm">{e.secteur}, {e.effectif}, {e.commune}</span>
        <span class="block text-sm text-doux">Liste d’entreprises fictive</span>
      </span>
      <button type="button" class="bouton" aria-label="Préparer une candidature chez {e.nom}" onclick={() => choisir(e.nom)}>
        Préparer une candidature
      </button>
    </li>
  {/each}
</ul>
{#if choisie}
  <div class="mt-5 flex flex-col gap-3">
    <h3 class="text-lg font-bold">Votre mail à {choisie}</h3>
    <p role="status">La candidature est préparée, dans le suivi.</p>
    <label class="champ">Objet<input type="text" bind:value={objet} /></label>
    <label class="champ">Message<textarea rows="6" bind:value={message}></textarea></label>
    <p class="text-sm text-doux">MonAïo n’envoie rien. Le mail part de votre boîte, par votre client mail.</p>
    <button type="button" class="bouton-plein self-start" onclick={adapter}>Adapter mon CV pour elle</button>
  </div>
{/if}
