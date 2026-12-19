<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Le bas de l'Accueil, après le contact : l'accès, les principes et les
  // sources, l'hébergement. Les travaux en cours sont dans la barre
  // d'avancement.
  import { resolve } from "$app/paths";
  import Section from "#lib/accueil/Section.svelte";
  import { ADRESSE } from "#lib/contact.js";

  const SOURCES = [
    "France Travail",
    "Greenhouse",
    "Lever",
    "Ashby",
    "Workable",
    "Choisir le service public",
    "BPCE",
  ];

  const lien = "-my-[11px] inline-block py-[11px] text-surface underline underline-offset-4";
</script>

<Section id="acces" titre="L’accès">
  <p class="text-surface">
    L’accès passera par une structure qui vous accompagne, ou par votre propre installation. Ce site n’a pas d’inscription.
  </p>
  <p>
    Gratuit pour les personnes qui cherchent un emploi. Logiciel libre, sans version payante
    réservée.
  </p>
</Section>

<Section id="principes" titre="Les principes et les sources">
  <ol class="flex list-decimal flex-col gap-3 pl-5">
    <li>
      Les données du candidat ne sont pas vendues, ses données personnelles ne quittent pas
      l’instance, et la structure ne verra que le statut de recherche qu’elle tiendra et ce que le
      candidat lui adressera. L’instance est l’installation de MonAïo qui héberge son compte. Ce
      partage du statut n’est pas encore en place.
    </li>
    <li>Un logiciel libre, qu’on pourra héberger, vérifier et quitter.</li>
    <li>Un tri qui donne ses raisons et ne note personne.</li>
    <li>Le lien avec la structure qui accompagne le candidat, en cours.</li>
  </ol>
  <p>
    Le logiciel est sous licence AGPL, sans open core&nbsp;: aucune fonction n’est réservée à une
    version fermée. Le serveur ne scrape jamais. Il ne lit que les sources publiées pour être lues
    ailleurs, et une source n’entre qu’avec la preuve qu’elle l’est.
  </p>
  <h3 id="sources-titre" class="mt-4 text-xl font-bold text-surface">
    Les sources que MonAïo sait lire
  </h3>
  <ul aria-labelledby="sources-titre" class="grid w-full gap-x-6 gap-y-1 text-surface sm:grid-cols-2">
    {#each SOURCES as source (source)}
      <li>{source}</li>
    {/each}
  </ul>
</Section>

<Section id="heberger" titre="Héberger ou contribuer">
  <p class="text-surface">On pourra l’héberger soi-même.</p>
  <p>
    Le code du produit n’est pas encore public. Pour parler d’une future installation ou d’une
    contribution, écrivez à
    <a href="mailto:{ADRESSE}" class={lien}>{ADRESSE}</a>. Le code de ce site est sous licence AGPL
    (<a href="{resolve('/mentions-legales')}/" class={lien}>voir les licences</a>).
  </p>
</Section>
