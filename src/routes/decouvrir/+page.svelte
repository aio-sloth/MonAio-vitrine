<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { asset } from "$app/paths";

  // Le parcours du suivi, geste par geste. Chaque geste a été fait à l'écran
  // sur une instance locale (#706). Les captures viennent de cette instance,
  // avec des données fictives ; aucune ne montre le canal « Annonce ».
  const GESTES = [
    {
      titre: "Ajouter une candidature faite ailleurs",
      texte:
        "Une candidature envoyée par une relation, à un salon, sur le site d’une entreprise ou en spontanée s’ajoute à la main : le poste, l’entreprise, la façon dont vous avez candidaté, où elle en est et sa date d’envoi.",
      image: "saisie", fichier: "captures/saisie.webp",
      largeur: 700,
      hauteur: 606,
      alt: "Le formulaire « Ajouter une candidature » rempli : poste Gestionnaire de paie, entreprise Maison Aubrac, état Envoyée, envoyée le 17 décembre 2026.",
    },
    {
      titre: "Tout voir au même endroit",
      texte:
        "« Ma recherche » réunit les candidatures, filtrables par état, la plus ancienne en attente d’abord. Une candidature spontanée sans réponse depuis 7 jours passe dans les relances, avec un message à ouvrir.",
      image: "suivi", fichier: "captures/suivi.webp",
      largeur: 900,
      hauteur: 1000,
      alt: "La page Ma recherche : une relance à faire pour le Cabinet Verdier, un entretien à venir chez Studio Marelle, puis la liste de trois candidatures avec leur état et les filtres Toutes, Envoyée, Relancée et En entretien.",
    },
    {
      titre: "Changer l’état",
      texte:
        "Préparée, envoyée, relancée, en entretien, puis proposition d’embauche, refusée ou abandonnée. La date est celle que vous choisissez, aujourd’hui par défaut.",
      image: "etat", fichier: "captures/etat.webp",
      largeur: 700,
      hauteur: 818,
      alt: "Le choix de l’état d’une candidature chez Studio Marelle : sept états proposés, « En entretien » coché, avec la date du jour.",
    },
    {
      titre: "Dater un entretien, garder ses notes",
      texte:
        "Un entretien prend une date et une heure. Les notes ne sont visibles que de vous. Une note ne se modifie pas : pour corriger, on en ajoute une autre.",
      image: "entretien", fichier: "captures/entretien.webp",
      largeur: 700,
      hauteur: 638,
      alt: "Une candidature avec un entretien le mardi 22 décembre à 14 h, et une note : « Entretien avec le responsable technique. Préparer deux exemples de maquettes. »",
    },
    {
      titre: "Retrouver l’entretien dans « À faire »",
      texte: "L’entretien s’affiche dans « À faire » à sa date, jusqu’à son heure.",
      image: "a-faire", fichier: "captures/a-faire.webp",
      largeur: 900,
      hauteur: 200,
      alt: "La section À faire de Ma recherche : mardi 22 décembre, entretien à 14 h, Intégrateur web, Studio Marelle.",
    },
    {
      titre: "Relire l’historique",
      texte:
        "Chaque changement d’état garde la date que vous avez choisie et le moment où vous l’avez noté. Rien ne s’y réécrit.",
      image: "historique", fichier: "captures/historique.webp",
      largeur: 700,
      hauteur: 229,
      alt: "L’historique d’une candidature : « En entretien » le 19 décembre 2026, puis « Envoyée » le 14 décembre 2026, chacun avec le moment où il a été noté.",
    },
  ] as const;
</script>

<svelte:head>
  <title>Découvrir l’outil&nbsp;: MonAïo</title>
  <meta
    name="description"
    content="Le suivi des candidatures de MonAïo, geste par geste, avec des captures sur données fictives."
  />
</svelte:head>

<article class="max-w-3xl py-8">
  <h1 class="text-[clamp(2rem,4vw,3rem)] leading-tight">Découvrir l’outil</h1>
  <p class="mt-4 max-w-2xl text-lg text-soft">
    Le suivi des candidatures de MonAïo, geste par geste. Les captures viennent d’une instance
    locale&nbsp;: les postes, les entreprises et les notes sont fictifs.
  </p>

  <ol class="mt-10 flex flex-col gap-14">
    {#each GESTES as geste, i (geste.image)}
      <li>
        <h2 class="text-2xl"><span class="text-soft">{i + 1}.</span> {geste.titre}</h2>
        <p class="mt-3 max-w-2xl text-soft">{geste.texte}</p>
        <a
          href={asset(geste.fichier)}
          class="mt-5 block w-fit max-w-full rounded-xl focus-visible:outline-offset-4"
        >
          <img
            src={asset(geste.fichier)}
            alt={geste.alt}
            width={geste.largeur}
            height={geste.hauteur}
            loading="lazy"
            decoding="async"
            class="h-auto max-w-full rounded-xl ring-1 ring-white/15"
          />
        </a>
      </li>
    {/each}
  </ol>

  <section class="mt-16">
    <h2 class="text-2xl">Pas encore dans le parcours</h2>
    <ul class="mt-4 flex max-w-2xl flex-col gap-3 text-soft">
      <li>
        <b class="text-surface">Prévue.</b> L’entretien dans la page Calendrier et dans son lien
        iCal. Pour l’instant, il s’affiche dans «&nbsp;À faire&nbsp;».
      </li>
      <li>
        <b class="text-surface">Prévue.</b> Un prochain geste libre sur chaque candidature. Seuls un
        entretien, un événement et la relance d’une candidature spontanée sont datés.
      </li>
    </ul>
  </section>
</article>
