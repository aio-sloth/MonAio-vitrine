<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { resolve } from "$app/paths";
  import { ADRESSE, EDITEUR } from "#lib/contact.js";
</script>

<svelte:head>
  <title>Mentions légales&nbsp;: MonAïo</title>
  <meta name="description" content="Qui édite et qui héberge le site de MonAïo." />
</svelte:head>

<article class="max-w-2xl py-8 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_p]:mt-3 [&_p]:text-soft">
  <h1 class="text-[clamp(2rem,4vw,3rem)] leading-tight">Mentions légales</h1>

  <h2>Éditeur</h2>
  <p>{EDITEUR} publie ce site à titre non professionnel.</p>
  <p>Direction de la publication&nbsp;: {EDITEUR}.</p>
  <p>
    Contact&nbsp;:
    <a href="mailto:{ADRESSE}" class="text-surface underline underline-offset-4">{ADRESSE}</a>
  </p>

  <h2>Hébergeur</h2>
  <p>Le site est servi par GitHub Pages.</p>
  <address class="mt-3 text-soft not-italic">
    GitHub, Inc.<br />
    88 Colin P. Kelly Jr. St.<br />
    San Francisco, CA 94107<br />
    États-Unis
  </address>

  <h2>Vos données</h2>
  <p>
    Ce site ne dépose aucun cookie, ne mesure pas sa fréquentation et n’a pas de formulaire. Il ne
    charge rien depuis un autre serveur. Son hébergeur, GitHub, enregistre l’adresse IP des
    visiteurs pour des raisons de sécurité.
  </p>

  <h2>Licences</h2>
  <p>
    Le code de ce site est sous licence AGPL, version 3 ou ultérieure. La police Figtree est sous
    <a href="{resolve('/')}licences/figtree-OFL.txt" class="text-surface underline underline-offset-4"
      >licence SIL Open Font 1.1</a
    >. La scène en 3D utilise three.js, sous
    <a href="{resolve('/')}licences/three-MIT.txt" class="text-surface underline underline-offset-4"
      >licence MIT</a
    >.
  </p>
</article>
