<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import "../app.css";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import Aio from "#lib/Aio.svelte";
  import BasDePage from "#lib/accueil/BasDePage.svelte";
  import Contacter from "#lib/Contacter.svelte";
  import { EDITEUR, GITHUB } from "#lib/contact.js";

  let { children } = $props();

  const accueil = $derived(page.route.id === "/");

  // Les deux onglets. Les chemins se résolvent à l'affichage.
  const ONGLETS = [
    { route: "/", nom: "Accueil" },
    { route: "/decouvrir", nom: "Découvrir l’outil" },
  ] as const;

  const lien =
    "inline-flex min-h-11 items-center border-b-2 border-transparent font-semibold leading-tight";
</script>

<div class="halo flex min-h-svh flex-col px-5 md:px-[6vw]">
  <header class="relative z-10 flex flex-wrap items-center gap-x-5 py-2 md:py-3">
    <span class="mr-auto inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">
      <svg aria-hidden="true" viewBox="-96 -96 192 192" class="size-9">
        <clipPath id="logo-v"><circle r="76" /></clipPath>
        <circle r="80" fill="#fde8ef" />
        <g clip-path="url(#logo-v)" fill="#b8204f">
          <g transform="translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22" /></g>
          <g transform="scale(-1,1) translate(-37,-13) rotate(-28)"><rect x="-92" y="-22" width="106" height="44" rx="22" /></g>
        </g>
        <circle r="84.5" fill="none" stroke="#d92a63" stroke-width="23" />
        <g fill="#0f1319"><ellipse cx="-42" cy="-10" rx="7" ry="8.5" /><ellipse cx="42" cy="-10" rx="7" ry="8.5" /></g>
        <path d="M-13 6 Q0 -2 13 6 Q8 20 0 20 Q-8 20 -13 6Z" fill="#0f1319" />
        <path d="M-22 32 Q0 46 22 32" fill="none" stroke="#0f1319" stroke-width="5" stroke-linecap="round" />
      </svg>
      <span>Mon<span class="text-accent">Aïo</span></span>
    </span>
    <nav aria-label="Principale" class="flex gap-x-4 min-[26rem]:gap-x-6">
      {#each ONGLETS as onglet (onglet.route)}
        <a
          href={onglet.route === "/" ? resolve("/") : `${resolve(onglet.route)}/`}
          aria-current={page.route.id === onglet.route ? "page" : undefined}
          class="{lien} aria-[current=page]:border-accent">{onglet.nom}</a
        >
      {/each}
    </nav>
  </header>

  <main class="flex flex-1 flex-col">
    {@render children()}
  </main>

  <!-- Chaque page se termine par le contact. Sur l'Accueil, il porte le titre « Parlons de vos besoins » et le bas de page le suit. -->
  <section
    id="contact"
    aria-labelledby="contact-titre"
    class="flex flex-col items-start gap-4 border-t border-surface/15 py-10 md:py-14"
  >
    <h2 id="contact-titre" class="text-3xl leading-tight md:text-4xl">
      {accueil ? "Parlons de vos besoins" : "Contact"}
    </h2>
    <p class="max-w-2xl text-lg text-surface">
      Écrivez pour parler des besoins de votre structure, d’une source ou du projet. Je peux vous
      montrer l’outil en visio, avec des données fictives.
    </p>
    <p class="max-w-2xl text-soft">
      MonAïo est en cours de développement. Instance d’essai sur demande&nbsp;: prévue.
    </p>
    <Contacter />
  </section>

  {#if accueil}<BasDePage />{/if}

  <footer class="flex flex-wrap items-center justify-between gap-x-5 py-3 text-sm text-soft">
    <span class="flex items-center gap-3">
      <!-- Sur l'Accueil, la signature porte Aïo et le lien vers
           l'organisation. -->
      {#if accueil}<Aio class="w-10" />{/if}
      Publié par {EDITEUR}
    </span>
    {#if accueil}
      <a href={GITHUB} class="inline-flex min-h-11 items-center underline underline-offset-4"
        >L’organisation aio-sloth sur GitHub</a
      >
    {/if}
    <a href="{resolve('/mentions-legales')}/" class="inline-flex min-h-11 items-center underline underline-offset-4">Mentions légales</a>
  </footer>
</div>
