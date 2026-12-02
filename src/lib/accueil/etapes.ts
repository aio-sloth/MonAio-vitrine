// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// La liste des dix étapes de la barre d'avancement : un fichier du site,
// tenu à la main. Un état n'y monte qu'avec une preuve : « Fonctionne »
// veut dire essayé à l'écran, sur une instance de démonstration, avec des
// données fictives (essais #706 du 28 novembre 2026). Avant la mise en
// ligne : réessayer les étapes comptées sur la version annoncée, et
// redater le relevé.
export const ETATS = ["Prévue", "En cours", "Construite, à essayer", "Fonctionne"] as const;
export type Etat = (typeof ETATS)[number];

export type Etape = {
  nom: string;
  etat: Etat;
  /** La situation que le visiteur reconnaît. */
  situation: string;
  /** Ce que fait MonAïo, ou ce qui existe déjà. */
  fait?: string;
  /** Ce qui manque : seulement dans le détail. */
  manque?: string;
  /** Une scène fictive animée, réservée aux étapes qui fonctionnent. */
  saynete?: string;
};

/** Le niveau, de 0 (prévue) à 3 (fonctionne) : le nombre de crans pleins. */
export const niveau = (e: Etape) => ETATS.indexOf(e.etat);

export const JALONS = ["Une partie marche", "Le parcours est à l’écran", "Essayé à l’écran"] as const;

export const RELEVE = "D’après les essais du 28 novembre 2026, avec des données fictives.";

export const ETAPES: Etape[] = [
  {
    nom: "Suivre ses candidatures au même endroit", etat: "Fonctionne",
    situation: "Le tableur prend du retard, et la date d’un entretien reste dans un e-mail.",
    fait: "Vos candidatures tiennent dans un seul suivi, y compris celles faites ailleurs, ajoutées à la main. Chacune garde son état, son historique daté et vos notes. Un entretien prend une date. Une candidature spontanée sans réponse passe dans les relances au bout de 7 jours.",
    saynete: `<div class="carte"><b>Développeuse web</b>Atelier Girouette <span class="puce">Envoyée</span></div>
      <div class="carte pose d1"><b>Intégratrice web</b>Studio Marmotte, ajoutée à la main<br><span class="puce vient d2">Entretien le 7 décembre</span></div>
      <div class="carte pose d4">Note : « Préparer deux exemples de refonte. »</div>`,
  },
  {
    nom: "Adapter son CV et garder la version envoyée", etat: "Fonctionne",
    situation: "À force de faire un fichier par candidature, on ne sait plus lequel est parti.",
    fait: "Vous saisissez votre CV une fois. Pour une candidature préparée, vous retouchez des textes, masquez des expériences, réordonnez des points et choisissez vos compétences. La candidature garde la version envoyée, à relire ou à télécharger en PDF. Votre CV de départ ne change pas.",
    manque: "On ne peut pas encore préparer une candidature depuis une offre.",
    saynete: `<div class="carte"><b>CV pour Studio Marmotte</b>Intégratrice web</div>
      <div class="carte">Cheffe de projet</div>
      <div class="carte masque">Vendeuse</div>
      <div class="carte pose d3"><b>Version envoyée, gardée</b>Le CV de départ n’a pas changé.</div>`,
  },
  {
    nom: "Trier les offres et voir pourquoi", etat: "Fonctionne",
    situation: "Il faut relire plusieurs sites, et on croise la même offre deux fois.",
    fait: "MonAïo réunit les offres de ses sources, les trie et donne ses raisons, sans les noter. Deux offres reconnues comme semblables tiennent sur une carte.",
    manque: "La lecture des offres à la source, dans les logiciels de recrutement des employeurs, n’a pas encore été essayée.",
    saynete: `<div class="carte pose"><b>Développeuse web (H/F)</b>Atelier Girouette, Lyon<br><span class="puce vient d2">3 des 4 compétences demandées</span></div>
      <div class="carte pose d1"><b>Intégrateur ou intégratrice web</b>Studio Marmotte<br><span class="puce vient d3">2 des 4 compétences demandées</span><span class="puce vient d4">1 an d’expérience demandé</span></div>`,
  },
  {
    nom: "Ajouter une offre vue ailleurs", etat: "Fonctionne",
    situation: "Les offres qu’on voulait garder se perdent dans des onglets.",
    fait: "Vous saisissez l’offre trouvée ailleurs. Elle rejoint vos mises de côté, et vous pouvez ensuite indiquer que vous avez candidaté. MonAïo garde son titre, l’entreprise, le lieu et le lien, jamais son texte.",
    saynete: `<div class="carte"><b>Une offre vue ailleurs</b><span class="vient d1 rang">Intégratrice web</span><span class="vient d2 rang">Studio Aubépine, Lyon</span></div>
      <div class="carte pose d4"><b>Mises de côté</b>Intégratrice web, Studio Aubépine<br><span class="puce">Saisie à la main</span></div>`,
  },
  {
    nom: "Repérer les entreprises où candidater", etat: "Fonctionne",
    situation: "Pour une candidature spontanée, on cherche des noms un par un.",
    fait: "MonAïo présente les entreprises qui recrutent probablement sur vos postes visés, d’après leurs embauches passées, les plus probables d’abord. Vous lisez leur secteur, leur effectif, leur commune et la liste qui les apporte, puis vous préparez une candidature spontanée.",
    manque: "Il faut un poste visé, une zone de recherche et une liste d’entreprises abonnée. Sans liste, la vue reste vide. Ce n’est pas un annuaire.",
    saynete: `<div class="carte pose d1"><b>Atelier Girouette</b>20 à 49 salariés, Lyon</div>
      <div class="carte pose d2"><b>Studio Marmotte</b>10 à 19 salariés, Villeurbanne</div>
      <div class="carte pose d3"><b>Pixels du Belvédère</b>6 à 9 salariés, Lyon</div>`,
  },
  {
    nom: "Suivre les événements emploi dans son calendrier", etat: "Construite, à essayer",
    situation: "Les dates des forums arrivent par des affiches et des e-mails, qu’il faut recopier.",
    fait: "L’écran est prévu pour les événements de vos zones de recherche et ceux à distance. Un lien iCal ajoute vos participations à un agenda comme Nextcloud.",
    manque: "L’arrivée des événements depuis France Travail reste à essayer. Les entretiens ne sont pas dans ce calendrier.",
  },
  {
    nom: "Être relié à son conseiller", etat: "En cours",
    situation: "Pour être accompagné dans MonAïo, le candidat doit être relié à son conseiller.",
    fait: "La structure peut déjà inviter son équipe par un lien.",
    manque: "Aucun écran ne relie encore un candidat à son conseiller.",
  },
  {
    nom: "Faire relire son CV par son conseiller", etat: "En cours",
    situation: "Le candidat veut un avis sur son CV de la part de la personne qui l’accompagne.",
    fait: "L’envoi et le commentaire ont marché à l’écran, après un rattachement fait hors de l’interface.",
    manque: "Le rattachement n’a pas d’écran, et la copie partagée ne reprend pas encore le CV saisi.",
  },
  {
    nom: "Demander de l’aide à sa structure", etat: "Prévue",
    situation: "Quand une recherche bloque, il faut pouvoir le dire à sa structure.",
    manque: "Rien n’est utilisable.",
  },
  {
    nom: "Une IA pour vous assister, sans vous inventer une vie", etat: "Prévue",
    situation: "Une IA qui écrit à votre place peut vous prêter une expérience que vous n’avez pas.",
    manque: "Rien n’est construit. Le but est une aide qui vous assiste et vous laisse la main.",
  },
];
