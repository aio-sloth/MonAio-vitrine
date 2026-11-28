<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Une section de l'Accueil, nommée par son titre : c'est par lui qu'on
  // l'atteint au lecteur d'écran. Sur ordinateur, le titre tient la colonne
  // de gauche.
  import type { Snippet } from "svelte";

  type Props = { id: string; titre: string; children: Snippet };

  let { id, titre, children }: Props = $props();
</script>

<section
  {id}
  aria-labelledby="{id}-titre"
  class="grid gap-x-12 gap-y-5 border-t border-surface/15 py-12 md:py-20 min-[56.25rem]:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]"
>
  <h2 id="{id}-titre" class="text-3xl leading-tight md:text-4xl">{titre}</h2>
  <div class="flex max-w-2xl flex-col items-start gap-4 text-lg text-soft">
    {@render children()}
  </div>
</section>
