<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // La barre d'avancement : dix étapes à trois crans, le compte calculé.
  // Chaque étape a son texte dans la page, lisible sans JavaScript. Avec
  // le script (`src/scene/fiche.ts`), il se range et s'ouvre au premier
  // plan, dans une fiche.
  import AioChantier from "#lib/AioChantier.svelte";
  import { ETAPES, JALONS, niveau, RELEVE } from "#lib/accueil/etapes.js";

  const fonctionnent = ETAPES.filter((e) => e.etat === "Fonctionne").length;
</script>

<section id="avancement" aria-labelledby="avancement-titre" class="avancement">
  <div class="avancement-tete">
    <AioChantier tenue="cle" class="aio-titre" />
    <h2 id="avancement-titre" class="text-3xl leading-tight md:text-5xl">Où en est MonAïo</h2>
    <p class="compte">{fonctionnent} étapes sur {ETAPES.length} fonctionnent</p>
    <p class="aide-fiche">Choisissez une étape pour voir le détail.</p>
  </div>
  <div>
    <ol class="etapes">
      {#each ETAPES as etape (etape.nom)}
        <li data-etape>
          <h3>
            <span class="ligne" data-ligne data-fonctionne={etape.etat === "Fonctionne" ? "" : undefined}>
              <span class="nom">{etape.nom}</span>
              <span class="etat">{etape.etat}</span>
              <span class="crans" aria-hidden="true">
                {#each [1, 2, 3] as cran (cran)}<i data-plein={niveau(etape) >= cran ? "" : undefined}></i>{/each}
              </span>
            </span>
          </h3>
          <div class="detail" data-detail>
            {#if etape.saynete}
              <figure class="scene">
                <div class="plateau" data-plateau>{@html etape.saynete}</div>
                <figcaption><span>Exemple fictif. Ce n’est pas un écran du logiciel.</span></figcaption>
              </figure>
            {/if}
            <div class="recit">
              <p>{etape.situation}</p>
              {#if etape.fait}<p>{etape.fait}</p>{/if}
              {#if etape.manque}
                <h4>Ce qui manque</h4>
                <p>{etape.manque}</p>
              {/if}
            </div>
            <ol class="jalons" aria-label="Avancement de l’étape" data-jalons>
              {#each JALONS as jalon, i (jalon)}
                <li data-plein={niveau(etape) > i ? "" : undefined}>{jalon}</li>
              {/each}
            </ol>
          </div>
        </li>
      {/each}
    </ol>
    <p class="releve">{RELEVE}</p>
  </div>
  <template data-chantier>
    <figure class="scene scene-chantier">
      <AioChantier tenue="panneau" class="aio-fiche" titre="Aïo avec un casque de chantier et un panneau « En construction »" />
    </figure>
  </template>
</section>
