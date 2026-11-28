<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import "../app.css";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { EDITEUR, GITHUB } from "#lib/contact.js";

  let { children } = $props();

  const lien = "inline-flex min-h-11 items-center border-b-2 border-transparent font-semibold";
</script>

<div class="halo flex min-h-svh flex-col px-5 md:px-[6vw]">
  <header class="flex flex-wrap items-center gap-x-5 py-2 md:py-3">
    <span class="mr-auto text-2xl font-extrabold tracking-tight">MonAïo</span>
    <nav aria-label="Principale" class="flex gap-5">
      <a
        href={resolve("/")}
        aria-current={page.route.id === "/" ? "page" : undefined}
        class="{lien} aria-[current=page]:border-accent">Accueil</a
      >
      <a href={GITHUB} class={lien}>GitHub</a>
    </nav>
  </header>

  <main class="flex flex-1 flex-col">
    {@render children()}
  </main>

  <footer class="flex flex-wrap items-center justify-between gap-x-5 py-3 text-sm text-soft">
    <span>Publié par {EDITEUR}</span>
    <a href="{resolve('/mentions-legales')}/" class="inline-flex min-h-11 items-center underline underline-offset-4">Mentions légales</a>
  </footer>
</div>
