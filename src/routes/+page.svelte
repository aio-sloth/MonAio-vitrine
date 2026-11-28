<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import Aio from "#lib/Aio.svelte";
  import { ADRESSE, COURRIEL_BESOINS } from "#lib/contact.js";
</script>

<svelte:head>
  <title>MonAïo&nbsp;: toute votre recherche d’emploi au même endroit</title>
  <meta
    name="description"
    content="Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. En développement."
  />
</svelte:head>

<div class="grid flex-1 content-center items-center gap-8 py-4 min-[56.25rem]:grid-cols-[minmax(0,6fr)_minmax(0,4fr)]">
  <div class="flex max-w-2xl flex-col items-start gap-4 md:gap-6">
    <h1 class="text-[clamp(1.75rem,4vw,3.75rem)] leading-[1.06]">
      Offres, candidatures, CV, entreprises&nbsp;: toute votre recherche d’emploi au même endroit.
    </h1>
    <p class="max-w-[32em] text-base text-soft md:text-xl">
      Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. Les données
      du candidat ne sont pas vendues.
    </p>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <a
        href={COURRIEL_BESOINS}
        class="inline-flex min-h-12 items-center rounded-control bg-accent px-6 font-bold text-surface"
        >Parler de vos besoins</a
      >
      <span class="text-lg font-semibold select-all">{ADRESSE}</span>
    </div>
    <p class="text-sm text-soft">
      <span class="block">En développement. Logiciel libre indépendant.</span>
      <span class="block">Le code n’est pas encore public.</span>
    </p>
  </div>
  <!-- La place de la scène à venir, dans le halo. -->
  <Aio class="w-32 justify-self-center min-[56.25rem]:w-[min(100%,18rem)]" />
</div>
