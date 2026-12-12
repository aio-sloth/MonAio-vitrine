<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { ADRESSE } from "#lib/contact.js";
  import Parcours from "#lib/demo/Parcours.svelte";
</script>

<svelte:head>
  <title>Démo&nbsp;: MonAïo</title>
  <meta name="description" content="Essayez les gestes de MonAïo avec des données fictives." />
  <!-- La démo s'anime avec un script du site. Sans lui, tout se lit à la suite. -->
  {@html '<script type="module" src="/scene/demo.js"></scr' + "ipt>"}
</svelte:head>

<article class="py-8">
  <h1 class="text-[clamp(2rem,4vw,3rem)] leading-tight">Démo</h1>
  <p class="mt-4 max-w-2xl text-lg text-soft">
    Camille, une personne fictive, cherche un poste dans le développement web. Ce que vous faites à
    une étape se retrouve dans son suivi. Rien n’est envoyé ni enregistré, et ces écrans ne sont pas
    ceux du logiciel.
  </p>

  <div data-demo><Parcours /></div>

  <section aria-labelledby="instance-titre" class="mt-10">
    <h2 id="instance-titre" class="text-2xl leading-tight">Essayer sur une instance</h2>
    <p class="mt-2 text-lg text-surface">Instance d’essai sur demande&nbsp;: prévue.</p>
    <p class="mt-1 text-soft">
      Pour en parler, écrivez à
      <a class="inline-flex min-h-11 items-center underline underline-offset-4" href="mailto:{ADRESSE}">{ADRESSE}</a>.
    </p>
  </section>
</article>
