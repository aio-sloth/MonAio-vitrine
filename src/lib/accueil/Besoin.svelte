<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Un besoin : le désordre, ce que MonAïo fait, puis la scène à l'état
  // rangé, en texte. L'exemple est toujours annoncé comme fictif.
  import type { Snippet } from "svelte";

  type Props = {
    id: string;
    titre: string;
    desordre: string;
    legende: string;
    children: Snippet;
    exemple: Snippet;
  };

  let { id, titre, desordre, legende, children, exemple }: Props = $props();
</script>

<section
  {id}
  aria-labelledby="{id}-titre"
  class="grid items-start gap-x-12 gap-y-6 py-8 md:py-12 min-[56.25rem]:grid-cols-[minmax(0,5fr)_minmax(0,5fr)]"
>
  <div class="flex max-w-xl flex-col gap-4">
    <h3 id="{id}-titre" class="text-2xl font-extrabold tracking-tight md:text-3xl">{titre}</h3>
    <p class="text-xl text-soft">{desordre}</p>
    <div class="flex flex-col gap-4 text-lg">
      {@render children()}
    </div>
  </div>
  <figure aria-labelledby="{id}-legende" class="w-full max-w-xl">
    <figcaption id="{id}-legende" class="mb-2 text-sm text-soft">
      Exemple fictif&nbsp;: {legende}
    </figcaption>
    <div class="overflow-hidden rounded-xl bg-surface text-ink">
      {@render exemple()}
    </div>
  </figure>
</section>
