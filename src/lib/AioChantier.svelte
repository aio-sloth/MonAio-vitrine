<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // Aïo en tenue de chantier : sa tête du produit, un casque, et une clé ou
  // un panneau « En construction ». Il porte le titre de la barre d'avancement
  // et les étapes qui ne fonctionnent pas encore.
  type Props = { tenue: "cle" | "panneau"; class?: string; titre?: string };

  let { tenue, class: classe = "", titre }: Props = $props();

  const id = $props.id();
  const decoupe = `aio-chantier-${id}`;
</script>

{#if tenue === "cle"}
  <svg
    viewBox="-122 -150 264 280"
    class={classe}
    role={titre ? "img" : undefined}
    aria-label={titre}
    aria-hidden={titre ? undefined : "true"}
  >
    <circle r="96" fill="#d92a63"/><clipPath id="{decoupe}"><circle r="73"/></clipPath><circle r="73" fill="#fde8ef"/><g clip-path="url(#{decoupe})" fill="#b8204f"><g transform="translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22"/></g><g transform="scale(-1,1) translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22"/></g></g><g fill="#0f1319"><ellipse cx="-42" cy="-10" rx="7" ry="8.5"/><ellipse cx="42" cy="-10" rx="7" ry="8.5"/></g><g fill="#fff"><circle cx="-39.5" cy="-13" r="2.2"/><circle cx="44.5" cy="-13" r="2.2"/></g><path d="M-13 6Q0-2 13 6Q8 20 0 20Q-8 20-13 6Z" fill="#0f1319"/><path d="M-22 32Q0 46 22 32" fill="none" stroke="#0f1319" stroke-width="5" stroke-linecap="round"/><g stroke="#0f1319" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-80-66C-80-113-46-134 0-134C46-134 80-113 80-66Z" fill="#ffc21a"/><path d="M-17-78V-130Q-17-142-6-142H6Q17-142 17-130V-78Q0-81-17-78Z" fill="#ffd451"/><path d="M-48-79C-50-100-44-117-31-128M48-79C50-100 44-117 31-128" fill="none"/><g fill="#0f1319" stroke="none"><rect x="-70" y="-90" width="17" height="8" rx="3"/><rect x="53" y="-90" width="17" height="8" rx="3"/></g><path d="M-100-74Q0-86 100-74Q108-72 107-66Q106-59 97-60Q0-48-97-60Q-106-59-107-66Q-108-72-100-74Z" fill="#ffc21a"/></g><g transform="translate(80 62) rotate(38)"><path d="M-10-27C-24-33-31-47-27-61C-24-70-18-76-10-79V-56L0-48L10-56V-79C18-76 24-70 27-61C31-47 24-33 10-27V50C10 56 6 60 0 60C-6 60-10 56-10 50Z" fill="#cfd6e0" stroke="#0f1319" stroke-width="5" stroke-linejoin="round"/><circle cy="44" r="4" fill="#0f1319"/></g>
  </svg>
{:else}
  <svg
    data-aio
    viewBox="-124 -150 248 354"
    class={classe}
    role={titre ? "img" : undefined}
    aria-label={titre}
    aria-hidden={titre ? undefined : "true"}
  >
    <circle r="96" fill="#d92a63"/><clipPath id="{decoupe}"><circle r="73"/></clipPath><circle r="73" fill="#fde8ef"/><g clip-path="url(#{decoupe})" fill="#b8204f"><g transform="translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22"/></g><g transform="scale(-1,1) translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22"/></g></g><g fill="#0f1319"><ellipse cx="-42" cy="-10" rx="7" ry="8.5"/><ellipse cx="42" cy="-10" rx="7" ry="8.5"/></g><g fill="#fff"><circle cx="-39.5" cy="-13" r="2.2"/><circle cx="44.5" cy="-13" r="2.2"/></g><path d="M-13 6Q0-2 13 6Q8 20 0 20Q-8 20-13 6Z" fill="#0f1319"/><path d="M-22 32Q0 46 22 32" fill="none" stroke="#0f1319" stroke-width="5" stroke-linecap="round"/><g stroke="#0f1319" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-80-66C-80-113-46-134 0-134C46-134 80-113 80-66Z" fill="#ffc21a"/><path d="M-17-78V-130Q-17-142-6-142H6Q17-142 17-130V-78Q0-81-17-78Z" fill="#ffd451"/><path d="M-48-79C-50-100-44-117-31-128M48-79C50-100 44-117 31-128" fill="none"/><g fill="#0f1319" stroke="none"><rect x="-70" y="-90" width="17" height="8" rx="3"/><rect x="53" y="-90" width="17" height="8" rx="3"/></g><path d="M-100-74Q0-86 100-74Q108-72 107-66Q106-59 97-60Q0-48-97-60Q-106-59-107-66Q-108-72-100-74Z" fill="#ffc21a"/></g><g stroke="#0f1319" stroke-width="5" stroke-linejoin="round"><path d="M-78 112V196M78 112V196" stroke="#8b94a3" stroke-width="11" stroke-linecap="round"/><rect x="-118" y="108" width="236" height="62" rx="8" fill="#ffc21a"/></g><text y="149" text-anchor="middle" font-weight="800" font-size="27" fill="#0f1319">En construction</text>
  </svg>
{/if}
