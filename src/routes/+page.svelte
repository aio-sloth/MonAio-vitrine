<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  import { resolve } from "$app/paths";
  import Aio from "#lib/Aio.svelte";
  import Besoin from "#lib/accueil/Besoin.svelte";
  import Contacter from "#lib/Contacter.svelte";
  import Section from "#lib/accueil/Section.svelte";
  import { ADRESSE } from "#lib/contact.js";

  const candidatures = [
    {
      poste: "Intégratrice web",
      entreprise: "Brasserie du Cadran",
      canal: "Relation",
      etat: "En entretien",
      suite: "Entretien le 1er décembre à 14 h 30",
      note: "Note\u00a0: préparer deux exemples de sites.",
    },
    {
      poste: "Développeuse web",
      entreprise: "Fonderie des Alizés",
      canal: "Candidature spontanée",
      etat: "Envoyée",
      suite: "À relancer depuis le 25 novembre",
    },
    {
      poste: "Développeuse front-end",
      entreprise: "Coopérative Lanterne",
      canal: "Site de l’entreprise",
      etat: "Refusée",
      suite: "Envoyée le 6 novembre, refusée le 20",
    },
    {
      poste: "Alternance en développement web",
      entreprise: "Association Le Phare",
      canal: "Salon ou job dating",
      etat: "Envoyée",
      suite: "Envoyée le 27 novembre",
    },
  ];

  const offres = [
    {
      poste: "Développeuse web (H/F)",
      lieu: "Atelier Girouette, Lyon",
      raisons: ["3 des 4 compétences demandées"],
      origine: "Aussi publiée sur Greenhouse",
    },
    {
      poste: "Intégrateur ou intégratrice web",
      lieu: "Studio Marmotte, Villeurbanne",
      raisons: ["2 des 4 compétences demandées", "1 an d’expérience demandé"],
    },
  ];

  // Elle n'entre pas dans le tri : elle rejoint les offres mises de côté.
  const offreReperee = { poste: "Intégratrice web", lieu: "Studio Aubépine, Lyon" };

  const entreprises = [
    { nom: "Atelier Girouette", effectif: "20 à 49 salariés", commune: "Lyon" },
    { nom: "Studio Marmotte", effectif: "10 à 19 salariés", commune: "Villeurbanne" },
    { nom: "Pixels du Belvédère", effectif: "6 à 9 salariés", commune: "Lyon" },
  ];

  // Le libellé de secteur tel que le produit l'affiche.
  const SECTEUR =
    "Télécommunications, programmation informatique, conseil, infrastructure informatique";

  const evenements = [
    {
      nom: "Job dating des métiers du web",
      quand: "Vendredi 4 décembre, de 9 h à 12 h",
      participe: true,
    },
    {
      nom: "Forum de l’emploi numérique",
      quand: "Mercredi 16 décembre, de 9 h à 17 h",
      participe: false,
    },
  ];

  const SOURCES = [
    "France Travail",
    "Greenhouse",
    "Lever",
    "Ashby",
    "Workable",
    "Choisir le service public",
    "BPCE",
  ];

  const lien = "text-surface underline underline-offset-4";
  const rangee = "border-b border-ink/10 px-4 py-3 last:border-b-0 md:px-5";
  const texteSecondaire = "text-sm text-ink/75";
  const pastille = "rounded-full border border-ink/25 px-3 py-0.5 text-sm font-semibold";
</script>

<svelte:head>
  <title>MonAïo&nbsp;: toute votre recherche d’emploi au même endroit</title>
  <meta
    name="description"
    content="Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. En développement."
  />
</svelte:head>

<!-- Le premier écran remplit la fenêtre et laisse voir qu'une suite vient. -->
<div class="grid min-h-[calc(100svh-13rem)] content-center items-center gap-8 py-4 min-[56.25rem]:grid-cols-[minmax(0,6fr)_minmax(0,4fr)]">
  <div class="flex max-w-2xl flex-col items-start gap-4 md:gap-6">
    <h1 class="text-[clamp(1.75rem,4vw,3.75rem)] leading-[1.06]">
      Offres, candidatures, CV, entreprises&nbsp;: toute votre recherche d’emploi au même endroit.
    </h1>
    <p class="max-w-[32em] text-base text-soft md:text-xl">
      Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. Les données
      du candidat ne sont pas vendues.
    </p>
    <Contacter />
    <p class="text-sm text-soft">
      <span class="block">En développement. Logiciel libre indépendant.</span>
      <span class="block">Le code n’est pas encore public.</span>
    </p>
  </div>
  <!-- La place de la scène à venir, dans le halo. -->
  <Aio class="w-32 justify-self-center min-[56.25rem]:w-[min(100%,18rem)]" />
</div>

<section aria-labelledby="besoins-titre" class="border-t border-surface/15 pt-12 md:pt-20">
  <h2 id="besoins-titre" class="text-3xl leading-tight md:text-4xl">Ce que MonAïo réunit</h2>
  <p class="mt-4 max-w-2xl text-lg text-soft">
    Chercher un emploi oblige à jongler entre un tableur, des sites d’offres, des versions de CV, des
    e-mails et un agenda, et cette dispersion fatigue. Dans les exemples qui suivent, les personnes,
    les offres, les entreprises et les événements sont fictifs.
  </p>

  <Besoin
    id="suivi"
    titre="Le suivi des candidatures"
    desordre="Le tableur prend du retard. La date d’un entretien est restée dans un e-mail."
    legende="quatre candidatures dans le même suivi"
  >
    <p>
      Vos candidatures tiennent dans un seul suivi, qu’elles viennent d’un site d’offres, d’une page
      carrière, d’un e-mail ou d’une rencontre. Une candidature faite hors de MonAïo s’ajoute à la main.
    </p>
    <p>
      Chacune garde son état, son historique daté et vos notes. Un entretien prend une date. Une
      candidature spontanée restée sans réponse passe dans les relances à faire au bout de 7 jours.
    </p>
    {#snippet exemple()}
      <ul>
        {#each candidatures as c (c.entreprise)}
          <li class={rangee}>
            <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <span class="font-bold">{c.poste}</span>
              <span class={pastille}>{c.etat}</span>
            </div>
            <p class={texteSecondaire}>{c.entreprise}. {c.canal}.</p>
            <p class="text-sm font-semibold">{c.suite}</p>
            {#if c.note}<p class={texteSecondaire}>{c.note}</p>{/if}
          </li>
        {/each}
      </ul>
    {/snippet}
  </Besoin>

  <Besoin
    id="cv"
    titre="Le CV"
    desordre="À force d’en faire un fichier par candidature, on ne sait plus lequel est parti."
    legende="le CV adapté à une candidature spontanée"
  >
    <p>
      Vous saisissez votre CV une fois. Pour une candidature que vous préparez, vous retouchez des
      textes, masquez des expériences, réordonnez des points marquants et choisissez vos compétences.
      Votre CV de départ ne change pas.
    </p>
    <p>
      Quand vous indiquez avoir candidaté avec ce CV adapté, la candidature le garde tel qu’il est
      parti, à relire ou à télécharger en PDF.
    </p>
    {#snippet exemple()}
      <p class="{rangee} {texteSecondaire}">Pour Studio Marmotte, candidature spontanée</p>
      <dl>
        <div class={rangee}>
          <dt class={texteSecondaire}>Titre affiché sous le nom</dt>
          <dd class="font-bold">Intégratrice web</dd>
        </div>
        <div class={rangee}>
          <dt class={texteSecondaire}>Expériences</dt>
          <dd>
            <span class="block font-semibold">Cheffe de projet, montrée</span>
            <span class="block text-ink/75">Vendeuse, masquée sur ce CV</span>
          </dd>
        </div>
        <div class={rangee}>
          <dt class={texteSecondaire}>Points marquants, dans le nouvel ordre</dt>
          <dd>
            <ol class="list-decimal pl-5">
              <li>Intégration de pages en HTML et CSS.</li>
              <li>Suivi de douze refontes de sites.</li>
            </ol>
          </dd>
        </div>
        <div class={rangee}>
          <dt class={texteSecondaire}>Compétences choisies</dt>
          <dd>HTML, CSS, JavaScript</dd>
        </div>
      </dl>
    {/snippet}
  </Besoin>

  <Besoin
    id="offres"
    titre="Les offres"
    desordre="Plusieurs sites à relire, la même offre croisée deux fois, et celles qu’on voulait garder perdues dans des onglets."
    legende="deux offres triées et une offre repérée"
  >
    <div class="flex flex-col gap-2 border-l-4 border-surface pl-4">
      <h4 class="text-xl font-extrabold tracking-tight">
        Les ATS, une source que peu de gens connaissent
      </h4>
      <p>
        Un ATS est le logiciel avec lequel un employeur publie ses offres et suit les candidatures.
        <strong>MonAïo se démarque en allant y lire les offres, à la source.</strong>
      </p>
      <p class="text-base text-soft">
        Il en lit quatre, Greenhouse, Lever, Ashby et Workable, pour les entreprises inscrites sur
        votre installation.
      </p>
    </div>
    <p>
      MonAïo réunit les offres de ses sources et les trie. Il donne les raisons, par exemple les
      compétences demandées que vous avez ou l’expérience attendue. Aucune offre ne reçoit de note.
      Deux offres reconnues comme semblables tiennent sur une carte, qui nomme l’autre source.
    </p>
    <p>
      Pour une offre trouvée ailleurs, l’extension de navigateur lit la page en un clic. Vous
      vérifiez, et elle rejoint vos mises de côté, avec le reste de votre recherche. Vous pouvez aussi
      la saisir à la main. MonAïo garde son titre, l’entreprise, le lieu et le lien, jamais son texte.
    </p>
    {#snippet exemple()}
      <ul>
        {#each offres as o (o.lieu)}
          <li class={rangee}>
            <p class="font-bold">{o.poste}</p>
            <p class={texteSecondaire}>{o.lieu}</p>
            <ul class="mt-2 flex flex-wrap gap-2">
              {#each o.raisons as raison (raison)}
                <li class={pastille}>{raison}</li>
              {/each}
            </ul>
            {#if o.origine}<p class="mt-2 text-sm">{o.origine}</p>{/if}
          </li>
        {/each}
      </ul>
      <div class="border-t-4 border-ink/10 px-4 py-3 md:px-5">
        <p class="mb-2 text-sm font-bold">Mises de côté</p>
        <p class="font-bold">{offreReperee.poste}</p>
        <p class={texteSecondaire}>{offreReperee.lieu}</p>
        <p class="mt-2 text-sm">Repérée avec l’extension sur la page carrière de l’entreprise</p>
      </div>
    {/snippet}
  </Besoin>

  <Besoin
    id="entreprises"
    titre="Les entreprises"
    desordre="Pour une candidature spontanée, on cherche des noms un par un, sans savoir qui risque de recruter."
    legende="les entreprises pour un poste visé autour de Lyon"
  >
    <p>
      MonAïo présente les entreprises qui recrutent probablement sur vos postes visés, d’après leurs
      embauches passées, les plus probables d’abord. Vous lisez leur secteur, leur effectif, leur
      commune et la liste qui les apporte, et vous préparez une candidature spontanée.
    </p>
    <p>
      Il faut un poste visé, une zone de recherche et, sur votre installation, un abonnement à une
      liste d’entreprises. Sans cette liste, la vue reste vide. Ce n’est pas un annuaire à parcourir.
    </p>
    {#snippet exemple()}
      <ol>
        {#each entreprises as e (e.nom)}
          <li class={rangee}>
            <p class="font-bold">{e.nom}</p>
            <p class="text-sm">{SECTEUR}, {e.effectif}, {e.commune}</p>
            <p class={texteSecondaire}>Apportée par la «&nbsp;Liste d’exemple&nbsp;»</p>
          </li>
        {/each}
      </ol>
    {/snippet}
  </Besoin>

  <Besoin
    id="calendrier"
    titre="Le calendrier"
    desordre="Les dates des forums et des job datings arrivent par des affiches et des e-mails, et il faut les recopier."
    legende="deux événements à venir"
  >
    <p>
      Le calendrier montre les événements emploi à venir dans vos zones de recherche, et ceux à
      distance. Ils viennent de France Travail. Pour les recevoir, votre installation a besoin
      d’identifiants fournis par ce service.
    </p>
    <p>
      Pour suivre vos participations, MonAïo est compatible avec Google Agenda et les autres agendas
      qui gèrent le protocole iCal. Vos entretiens datés restent dans la liste «&nbsp;À faire&nbsp;»,
      hors du calendrier.
    </p>
    {#snippet exemple()}
      <ul>
        {#each evenements as e (e.nom)}
          <li class={rangee}>
            <p class="font-bold">{e.nom}</p>
            <p class="text-sm">{e.quand}, à distance</p>
            {#if e.participe}<p class="mt-2"><span class={pastille}>Je participe</span></p>{/if}
          </li>
        {/each}
      </ul>
    {/snippet}
  </Besoin>
</section>

<Section id="structures" titre="Pour les structures et les écoles">
  <p class="text-surface">
    Écoles, Missions Locales&nbsp;: pour vos chargés de relations entreprises, le projet a des pistes.
  </p>
  <p class="text-xl font-semibold text-surface">
    Trouver les entreprises à contacter ou à inviter, voir ce qu’elles recrutent, marquer les
    partenaires&nbsp;: rien de cela n’existe encore. Le projet cherche des structures et des écoles
    pour le construire avec elles.
  </p>
  <p>
    Pour savoir qui contacter ou inviter, on partirait des postes visés des candidats pris ensemble.
    Pour voir ce qu’une entreprise recrute, on partirait de ses offres en ligne. Un carnet de contacts, de notes
    ou d’échanges ne fait pas partie de ces pistes.
  </p>
  <p>
    Le lien entre le candidat et son conseiller figure, lui, parmi les travaux
    <a href="#en-cours" class={lien}>en cours</a>.
  </p>
  <Contacter />
</Section>

<Section id="acces" titre="L’accès">
  <p class="text-surface">
    MonAïo est en développement. L’accès passera par une structure qui vous accompagne, ou par votre
    propre installation. Ce site n’a pas d’inscription.
  </p>
  <p>
    Gratuit pour les personnes qui cherchent un emploi. Logiciel libre, sans version payante
    réservée.
  </p>
</Section>

<Section id="en-cours" titre="En cours">
  <p>Ces parties ne sont pas encore utilisables.</p>
  <ul class="flex list-disc flex-col gap-3 pl-5">
    <li>
      <strong class="text-surface">Le rattachement au conseiller.</strong> Aucun écran ne relie encore
      un candidat à son conseiller.
    </li>
    <li>
      <strong class="text-surface">La relecture du CV</strong> par le conseiller. Elle dépend du rattachement,
      et la copie à partager ne reprend pas encore le CV que le candidat a saisi.
    </li>
    <li>
      <strong class="text-surface">Le statut de recherche et l’accompagnement.</strong> Aucun écran ne
      permet encore à la structure de les tenir.
    </li>
  </ul>
</Section>

<Section id="principes" titre="Les principes et les sources">
  <ol class="flex list-decimal flex-col gap-3 pl-5">
    <li>
      Les données du candidat ne sont pas vendues, ses données personnelles ne quittent pas
      l’instance, et la structure ne verra que le statut de recherche qu’elle tiendra et ce que le
      candidat lui adressera. L’instance est l’installation de MonAïo qui héberge son compte. Le
      statut de recherche est en cours.
    </li>
    <li>Un logiciel libre, qu’on pourra héberger, vérifier et quitter.</li>
    <li>Un tri qui donne ses raisons et ne note personne.</li>
    <li>Le lien avec la structure qui accompagne le candidat, en cours.</li>
  </ol>
  <p>
    Le logiciel est sous licence AGPL, sans open core&nbsp;: aucune fonction n’est réservée à une
    version fermée. Le serveur ne scrape jamais. Il ne lit que les sources publiées pour être lues
    ailleurs, et une source n’entre qu’avec la preuve qu’elle l’est.
  </p>
  <h3 id="sources-titre" class="mt-4 text-xl font-bold text-surface">
    Les sources que MonAïo sait lire
  </h3>
  <ul aria-labelledby="sources-titre" class="grid w-full gap-x-6 gap-y-1 text-surface sm:grid-cols-2">
    {#each SOURCES as source (source)}
      <li>{source}</li>
    {/each}
  </ul>
</Section>

<Section id="heberger" titre="Héberger ou contribuer">
  <p class="text-surface">On pourra l’héberger soi-même.</p>
  <p>
    Le code du produit n’est pas encore public. Pour parler d’une future installation ou d’une
    contribution, écrivez à
    <a href="mailto:{ADRESSE}" class={lien}>{ADRESSE}</a>. Le code de ce site est sous licence AGPL
    (<a href="{resolve('/mentions-legales')}/" class={lien}>voir les licences</a>).
  </p>
</Section>

<Section id="contact" titre="Contact">
  <p class="text-surface">
    Écrivez pour parler des besoins de votre structure, d’une source ou du projet.
  </p>
  <Contacter />
</Section>
