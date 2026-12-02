<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { ordonner, VERSION_ORIGINE } from "#lib/classement/classement.js";
  import { dire, direProfil, OFFRES, PROFIL, REFERENCE } from "#lib/classement/demo.js";

  // Calculé à la construction : la liste triée est dans le HTML reçu.
  const classees = ordonner(OFFRES, PROFIL, REFERENCE);
</script>

<svelte:head>
  <title>Démo&nbsp;: MonAïo</title>
  <meta name="description" content="Le tri d’offres de MonAïo, sur des offres fictives, avec ses raisons." />
</svelte:head>

<article class="max-w-3xl py-8">
  <h1 class="text-[clamp(2rem,4vw,3rem)] leading-tight">Démo</h1>
  <p class="mt-4 text-lg text-soft">
    Six offres fictives, triées pour un profil fictif. MonAïo montre l’ordre et ses raisons, jamais
    une note.
  </p>

  <section aria-labelledby="profil-titre" class="mt-8">
    <h2 id="profil-titre" class="text-2xl leading-tight">Le profil</h2>
    <p class="mt-2 text-surface">{direProfil(PROFIL)}.</p>
  </section>

  <section aria-labelledby="liste-titre" class="mt-8">
    <h2 id="liste-titre" class="text-2xl leading-tight">Les offres, dans l’ordre</h2>
    <ol class="mt-4 flex list-decimal flex-col gap-4 pl-7 marker:font-bold marker:text-soft">
      {#each classees as { offre, classement } (offre.id)}
        <li class="pl-2">
          <h3 class="text-xl leading-snug font-bold">{offre.intitule}</h3>
          <p class="text-soft">{offre.entreprise} · {offre.lieu} · {offre.contrat}</p>
          <ul class="mt-2 flex flex-col gap-1 text-surface">
            {#each classement.raisons as raison (raison.type + ("code" in raison ? raison.code : ""))}
              <li>{dire(raison)}</li>
            {/each}
          </ul>
        </li>
      {/each}
    </ol>
    <p class="mt-6 text-sm text-soft">
      Offres, entreprises et salaires inventés. Le tri vient du classement du produit, porté tel
      quel : {VERSION_ORIGINE}.
    </p>
  </section>

  <section aria-labelledby="instance-titre" class="mt-10">
    <h2 id="instance-titre" class="text-2xl leading-tight">Essayer sur une instance</h2>
    <p class="mt-2 text-lg text-surface">Instance d’essai sur demande : prévue.</p>
  </section>
</article>
