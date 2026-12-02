<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Aïo, le paresseux de MonAïo : sa tête au repos, tirée du produit
  // (`frontend/src/lib/ui/Aio.svelte`), bord corrigé (#747 : disque 80, découpe
  // 76, anneau par-dessus ; le produit garde l’ancien). Pure illustration : le lecteur
  // d'écran ne la voit pas. `static/favicon.svg` reprend le même dessin.
  type Props = { class?: string };

  let { class: classe = "" }: Props = $props();

  // Propre à chaque Aïo de la page : le visage découpe les taches.
  const id = $props.id();
  const decoupe = `aio-visage-${id}`;
</script>

<svg aria-hidden="true" viewBox="-96 -96 192 192" class={classe}>
  <clipPath id={decoupe}><circle r="76" /></clipPath>
  <circle r="80" class="fill-accent-soft" />
  <g clip-path="url(#{decoupe})" class="fill-accent-strong">
    <g transform="translate(-37,-13) rotate(-28)">
      <rect x="-92" y="-22" width="106" height="44" rx="22" />
    </g>
    <g transform="scale(-1,1) translate(-37,-13) rotate(-28)">
      <rect x="-92" y="-22" width="106" height="44" rx="22" />
    </g>
  </g>
  <circle r="84.5" fill="none" stroke-width="23" class="stroke-accent" />
  <g class="fill-ink">
    <ellipse cx="-42" cy="-10" rx="7" ry="8.5" />
    <ellipse cx="42" cy="-10" rx="7" ry="8.5" />
    <circle cx="-39.5" cy="-13" r="2.2" class="fill-surface" />
    <circle cx="44.5" cy="-13" r="2.2" class="fill-surface" />
  </g>
  <path d="M-13 6 Q0 -2 13 6 Q8 20 0 20 Q-8 20 -13 6Z" class="fill-ink" />
  <path d="M-22 32 Q0 46 22 32" class="stroke-ink" fill="none" stroke-width="5" stroke-linecap="round" />
</svg>
