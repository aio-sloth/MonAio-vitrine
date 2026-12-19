<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { asset } from "$app/paths";

  // Les parcours du suivi et du CV, geste par geste. Chaque geste a été fait
  // à l'écran sur une instance locale (#706). Les captures viennent de cette instance,
  // avec des données fictives ; aucune ne montre le canal « Annonce ».
  const SUIVI = [
    {
      titre: "Ajouter une candidature faite ailleurs",
      texte:
        "Une candidature envoyée par une relation, à un salon, sur le site d’une entreprise ou en spontanée s’ajoute à la main, avec le poste, l’entreprise, son état et sa date d’envoi. Le canal se choisit dans le même formulaire.",
      image: "saisie", fichier: "captures/saisie.webp", grande: "captures/saisie@2x.webp", mobile: "captures/m-saisie.webp", mobileGrande: "captures/m-saisie@2x.webp", mLargeur: 375, mHauteur: 660,
      largeur: 480,
      hauteur: 606,
      alt: "Le formulaire « Ajouter une candidature » rempli : poste Gestionnaire de paie, entreprise Maison Aubrac, état Envoyée, envoyée le 17 décembre 2026.",
    },
    {
      titre: "Tout voir au même endroit",
      texte:
        "« Ma recherche » réunit les candidatures, filtrables par état, la plus ancienne en attente d’abord. Une candidature spontanée sans réponse depuis 7 jours passe dans les relances, avec un message à ouvrir.",
      image: "suivi", fichier: "captures/suivi.webp", grande: "captures/suivi@2x.webp", mobile: "captures/m-suivi.webp", mobileGrande: "captures/m-suivi@2x.webp", mLargeur: 375, mHauteur: 1265,
      largeur: 885,
      hauteur: 1000,
      alt: "La page Ma recherche : une relance à faire pour le Cabinet Verdier, un entretien à venir chez Studio Marelle, puis la liste de trois candidatures avec leur état et les filtres Toutes, Envoyée, Relancée et En entretien.",
    },
    {
      titre: "Changer l’état",
      texte:
        "Préparée, envoyée, relancée, en entretien, puis proposition d’embauche, refusée ou abandonnée. La date est celle que vous choisissez, aujourd’hui par défaut.",
      image: "etat", fichier: "captures/etat.webp", grande: "captures/etat@2x.webp", mobile: "captures/m-etat.webp", mobileGrande: "captures/m-etat@2x.webp", mLargeur: 375, mHauteur: 628,
      largeur: 700,
      hauteur: 818,
      alt: "Le choix de l’état d’une candidature chez Studio Marelle : sept états proposés, « En entretien » coché, avec la date du jour.",
    },
    {
      titre: "Dater un entretien, garder ses notes",
      texte:
        "Un entretien prend une date et une heure. Les notes ne sont visibles que de vous. Une note ne se modifie pas, on en ajoute une autre pour corriger.",
      image: "entretien", fichier: "captures/entretien.webp", grande: "captures/entretien@2x.webp", mobile: "captures/m-entretien.webp", mobileGrande: "captures/m-entretien@2x.webp", mLargeur: 375, mHauteur: 817,
      largeur: 700,
      hauteur: 638,
      alt: "Une candidature avec un entretien le mardi 22 décembre à 14 h, et une note : « Entretien avec le responsable technique. Préparer deux exemples de maquettes. »",
    },
    {
      titre: "Retrouver l’entretien dans « À faire »",
      texte: "L’entretien s’affiche dans « À faire » à sa date, jusqu’à son heure.",
      image: "a-faire", fichier: "captures/a-faire.webp", grande: "captures/a-faire@2x.webp", mobile: "captures/m-a-faire.webp", mobileGrande: "captures/m-a-faire@2x.webp", mLargeur: 375, mHauteur: 200,
      largeur: 885,
      hauteur: 200,
      alt: "La section À faire de Ma recherche : mardi 22 décembre, entretien à 14 h, Intégrateur web, Studio Marelle.",
    },
    {
      titre: "Relire l’historique",
      texte:
        "Chaque changement d’état garde la date que vous avez choisie et le moment où vous l’avez noté. Rien ne s’y réécrit.",
      image: "historique", fichier: "captures/historique.webp", grande: "captures/historique@2x.webp", mobile: "captures/m-historique.webp", mobileGrande: "captures/m-historique@2x.webp", mLargeur: 375, mHauteur: 269,
      largeur: 700,
      hauteur: 249,
      alt: "L’historique d’une candidature : « En entretien » le 19 décembre 2026, puis « Envoyée » le 14 décembre 2026, chacun avec le moment où il a été noté.",
    },
  ] as const;

  const CV = [
    {
      titre: "Saisir son CV une fois",
      texte:
        "Mon CV réunit votre identité, vos expériences et leurs points marquants, votre formation et vos compétences. Chaque CV en est tiré.",
      image: "cv-mon-cv", fichier: "captures/cv-mon-cv.webp", grande: "captures/cv-mon-cv@2x.webp", mobile: "captures/m-cv-mon-cv.webp", mobileGrande: "captures/m-cv-mon-cv@2x.webp", mLargeur: 375, mHauteur: 800,
      largeur: 700,
      hauteur: 815,
      alt: "La page Mon CV, section Expériences : l’expérience « Intégrateur web, Agence Horizon » ouverte : poste, entreprise, dates de début et de fin, site de l’entreprise.",
    },
    {
      titre: "Retoucher le titre et le résumé pour une candidature",
      texte:
        "Depuis une candidature préparée, « Adapter mon CV » change le titre visé et le résumé pour elle seule. Le texte de Mon CV reste affiché dessous, avec un lien pour le rétablir.",
      image: "cv-adapte-textes", fichier: "captures/cv-adapte-textes.webp", grande: "captures/cv-adapte-textes@2x.webp", mobile: "captures/m-cv-adapte-textes.webp", mobileGrande: "captures/m-cv-adapte-textes@2x.webp", mLargeur: 375, mHauteur: 626,
      largeur: 700,
      hauteur: 583,
      alt: "L’écran Adapter mon CV : le titre visé passe de « Intégrateur web » à « Intégrateur web, accessibilité » et le résumé est réécrit. Chaque champ affiche « Modifié », le texte de Mon CV et « Rétablir le texte de mon CV ».",
    },
    {
      titre: "Masquer une expérience",
      texte: "Une expérience hors sujet se masque d’un interrupteur. Les points marquants se retouchent un par un.",
      image: "cv-adapte-experiences", fichier: "captures/cv-adapte-experiences.webp", grande: "captures/cv-adapte-experiences@2x.webp", mobile: "captures/m-cv-adapte-experiences.webp", mobileGrande: "captures/m-cv-adapte-experiences@2x.webp", mLargeur: 375, mHauteur: 936,
      largeur: 700,
      hauteur: 701,
      alt: "Deux expériences : « Intégrateur web, Agence Horizon » affichée avec ses deux points marquants, et « Développeur front-end, Imprimerie Vasseur » masquée sur ce CV.",
    },
    {
      titre: "Voir l’aperçu avant d’envoyer",
      texte: "L’aperçu montre le CV adapté et son nombre de pages. Mon CV n’a pas bougé.",
      image: "cv-apercu", fichier: "captures/cv-apercu.webp", grande: "captures/cv-apercu@2x.webp", mobile: "captures/m-cv-apercu.webp", mobileGrande: "captures/m-cv-apercu@2x.webp", mLargeur: 375, mHauteur: 840,
      largeur: 700,
      hauteur: 763,
      alt: "L’aperçu du CV adapté, sur une page et une colonne : nom, titre « Intégrateur web, accessibilité », profil réécrit, une seule expérience et les compétences, avec le bouton « Télécharger le CV adapté ».",
    },
    {
      titre: "Garder la version envoyée",
      texte:
        "« J’ai candidaté » fige le CV adapté. La fiche de la candidature indique « CV adapté, envoyé le… » et l’ouvre en lecture seule.",
      image: "cv-fiche", fichier: "captures/cv-fiche.webp", grande: "captures/cv-fiche@2x.webp", mobile: "captures/m-cv-fiche.webp", mobileGrande: "captures/m-cv-fiche@2x.webp", mLargeur: 375, mHauteur: 197,
      largeur: 700,
      hauteur: 197,
      alt: "Sur la fiche de la candidature, la rubrique CV envoyé : « CV adapté, envoyé le 19 déc. 2026 » et le bouton « Voir mon CV envoyé ».",
    },
    {
      titre: "Relire ce qui a changé",
      texte:
        "Le CV envoyé se compare à Mon CV d’aujourd’hui, sur le titre, le résumé et les expériences masquées. Le titre et le résumé peuvent être repris dans Mon CV.",
      image: "cv-ecarts", fichier: "captures/cv-ecarts.webp", grande: "captures/cv-ecarts@2x.webp", mobile: "captures/m-cv-ecarts.webp", mobileGrande: "captures/m-cv-ecarts@2x.webp", mLargeur: 375, mHauteur: 648,
      largeur: 700,
      hauteur: 552,
      alt: "La rubrique « Ce que vous avez changé » : le titre et le résumé de Mon CV barrés, le texte envoyé dessous, chacun avec « Reprendre dans Mon CV », puis l’expérience masquée chez Imprimerie Vasseur.",
    },
  ] as const;

  const PARCOURS = [
    {
      titre: "Suivre ses candidatures",
      intro: "Celles faites sur un site, par une relation ou en personne tiennent dans le même suivi.",
      gestes: SUIVI,
    },
    {
      titre: "Adapter son CV à une candidature",
      intro: "Vous saisissez votre CV une fois, puis vous l’adaptez pour chaque candidature préparée.",
      gestes: CV,
    },
  ] as const;
</script>

<svelte:head>
  <title>Découvrir l’outil&nbsp;: MonAïo</title>
  <meta
    name="description"
    content="Le suivi des candidatures et le CV adapté de MonAïo, geste par geste, avec des captures sur données fictives."
  />
</svelte:head>

<article class="mx-auto w-full max-w-[76rem] py-8">
  <h1 class="text-[clamp(2rem,4vw,3rem)] leading-tight">Découvrir l’outil</h1>
  <p class="mt-4 max-w-3xl text-lg text-soft">
    Le suivi des candidatures, puis le CV adapté à chacune, geste par geste. Les captures viennent
    d’une instance locale. Les postes, les entreprises et les notes sont fictifs.
  </p>

  {#each PARCOURS as parcours (parcours.titre)}
    <section class="mt-16">
      <h2 class="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight">{parcours.titre}</h2>
      <p class="mt-3 max-w-2xl text-soft">{parcours.intro}</p>
      <ol role="list" class="mt-10 flex flex-col gap-16 [counter-reset:geste]">
        {#each parcours.gestes as geste (geste.image)}
          <li class="grid gap-5 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-14">
            <div>
              <h3
                class="text-xl leading-snug font-bold tracking-normal before:mb-3 before:grid before:size-9 before:place-items-center before:rounded-full before:bg-white/10 before:text-base before:font-bold before:[counter-increment:geste] before:content-[counter(geste)]"
              >
                {geste.titre}
              </h3>
              <p class="mt-3 text-soft">{geste.texte}</p>
            </div>
            <!-- Le fond de la capture : les marges grises des captures s'y fondent,
                 quelle que soit leur largeur. -->
            <figure class="max-w-[900px] overflow-hidden rounded-xl bg-[#f6f7f9] ring-1 ring-white/15">
              <picture>
                <source
                  media="(max-width: 767px)"
                  srcset="{asset(geste.mobile)} 1x, {asset(geste.mobileGrande)} 2x"
                  width={geste.mLargeur}
                  height={geste.mHauteur}
                />
                <img
                  src={asset(geste.fichier)}
                  srcset="{asset(geste.fichier)} {geste.largeur}w, {asset(geste.grande)} {geste.largeur * 2}w"
                  sizes="(min-width: 1024px) min({geste.largeur}px, calc(100vw - 27rem)), {geste.largeur}px"
                  alt={geste.alt}
                  width={geste.largeur}
                  height={geste.hauteur}
                  loading="lazy"
                  decoding="async"
                  class="mx-auto h-auto max-w-full"
                />
              </picture>
            </figure>
          </li>
        {/each}
      </ol>
    </section>
  {/each}

  <section class="mt-16">
    <h2 class="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight">Pas encore dans le parcours</h2>
    <ul class="mt-4 flex max-w-2xl flex-col gap-3 text-soft">
      <li>
        <b class="text-surface">Prévue.</b> L’entretien dans la page Calendrier et dans son lien
        iCal. Pour l’instant, il s’affiche dans «&nbsp;À faire&nbsp;».
      </li>
      <li>
        <b class="text-surface">Prévue.</b> Un prochain geste libre sur chaque candidature. Seuls un
        entretien, un événement et la relance d’une candidature spontanée sont datés.
      </li>
      <li>
        <b class="text-surface">Prévue.</b> Adapter son CV depuis une offre du feed. Pour l’instant,
        la candidature se prépare d’abord à la main.
      </li>
    </ul>
  </section>
</article>
