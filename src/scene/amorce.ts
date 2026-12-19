// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le seul script que reçoit tout visiteur de l'Accueil. Le texte et le
// contact sont déjà lisibles : il décide ensuite si la 3D se charge. Sans
// elle, la page reste la version en texte, chaque scène à l'état rangé.
import { APRES_COURONNE, ARRETS_APRES, ARRETS_AVANT, course as mesures, CRANS, ecrans, palier, positionDe, progressionA, TEXTES, type Texte } from "./deroule.js";
import type { Scene } from "./scene.js";

declare global {
  interface Window {
    /** Posé par les tests : charger la 3D même sans carte graphique. */
    forcerScene?: boolean;
    /** La couture des tests, ouverte seulement si la 3D est forcée. */
    sceneAio?: Pick<Scene, "releve" | "temoin">;
  }
}

type Navigateur = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

const racine = document.documentElement;
const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)");
const force = window.forcerScene === true;

function peutAfficher(): boolean {
  if (mouvementReduit.matches) return false;
  if (force) return true;
  const n = navigator as Navigateur;
  if (n.connection?.saveData) return false;
  if (n.deviceMemory !== undefined && n.deviceMemory <= 2) return false;
  const contexte = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  return contexte !== null;
}

async function lancer() {
  const toile = document.querySelector<HTMLCanvasElement>("[data-toile]");
  const piste = document.querySelector<HTMLElement>("[data-piste]");
  if (!toile || !piste || !peutAfficher()) return;

  const { demarrer } = await import("./scene.js");
  const police = "Figtree Variable";
  await Promise.all([400, 600, 700, 800].map((g) => document.fonts.load(`${g} 40px "${police}"`)));

  const textes = [...document.querySelectorAll<HTMLElement>("[data-texte]")];
  const moments = [...document.querySelectorAll<HTMLElement>("[data-moment]")];
  const repere = document.querySelector<HTMLElement>("[data-repere]");
  // La piste se mesure sur la hauteur au chargement : la barre d'adresse qui
  // se replie ne la change pas.
  const crans = [...document.querySelectorAll<HTMLElement>("[data-cran]")];
  const mention = document.querySelector<HTMLElement>("[data-mention]");
  const ecran = innerHeight;
  const { total } = mesures(ecran);
  const course = () => total;
  const progression = () => progressionA(scrollY, ecran);
  const dans = (p: number, nom: Texte) => p >= TEXTES[nom][0] && p < TEXTES[nom][1];

  // Le défilement entraîne lui-même la sortie de la scène, sans passer par le
  // script, qui la ferait traîner derrière le doigt.
  const sortieNative = CSS.supports("animation-timeline: scroll()");
  if (sortieNative) {
    racine.style.setProperty("--course", `${course()}px`);
    racine.style.setProperty("--ecran", `${ecran}px`);
    racine.classList.add("sortie-native");
  }

  function relayer() {
    const p = progression();
    // Au-delà de la course, la scène part avec la page.
    if (!sortieNative) racine.style.setProperty("--sortie", `${Math.min(0, course() - scrollY)}px`);
    for (const texte of textes) {
      const noms = texte.dataset.texte!.split(" ") as Texte[];
      texte.toggleAttribute("data-visible", noms.some((nom) => dans(p, nom)));
    }
    mention?.toggleAttribute("data-visible", p >= ecrans(0.9));
    for (const moment of moments) {
      moment.toggleAttribute("data-cache", !dans(p, moment.dataset.moment as Texte));
    }
  }

  // L'espace libre pour la scène : à droite du texte, ou dessous sur écran étroit.
  // Le bas se mesure depuis la toile, dont la hauteur ne change pas : la barre
  // d'adresse qui revient ne recadre pas la scène.
  let marge: number | undefined;
  function zone() {
    const cadre = toile!.getBoundingClientRect();
    const large = cadre.width >= 900;
    if (marge === undefined && repere) marge = cadre.bottom - repere.getBoundingClientRect().top;
    const bas = cadre.height - (marge ?? 0) - 12;
    let droite = 0;
    let dessous = 0;
    for (const texte of textes) {
      if (!texte.hasAttribute("data-visible")) continue;
      // Les enfants donnent l'encombrement réel du texte.
      for (const bloc of texte.querySelectorAll<HTMLElement>("[data-bloc]")) {
        if (bloc.closest("[data-cache]")) continue;
        const r = bloc.getBoundingClientRect();
        droite = Math.max(droite, r.right - cadre.left);
        dessous = Math.max(dessous, r.bottom - cadre.top);
      }
    }
    // La mention « En développement » garde sa bande en haut.
    const haut = mention?.hasAttribute("data-visible") ? mention.getBoundingClientRect().bottom - cadre.top + 8 : 0;
    dessous = Math.max(dessous, haut - 10);
    return large
      ? { x0: droite + 24, y0: Math.max(40, haut), x1: cadre.width - 24, y1: bas }
      : { x0: 6, y0: dessous + 10, x1: cadre.width - 6, y1: bas };
  }

  // Le contenu qui suit ne doit pas se déplacer sous les yeux de qui lit déjà plus bas.
  const suite = (piste.closest("section")?.nextElementSibling ?? null) as HTMLElement | null;
  const avant = suite?.getBoundingClientRect().top ?? 0;
  const plusBas = scrollY > innerHeight / 2;
  piste.style.height = `${total + ecran}px`;
  racine.classList.add("avec-scene");
  if (plusBas && suite) scrollBy({ top: suite.getBoundingClientRect().top - avant, behavior: "instant" });
  relayer();
  // Les arrêts ne servent qu'au toucher : sans la règle CSS qui les sort du
  // flux, ils allongeraient la page sous le pied de page.
  const tactile = matchMedia("(pointer: coarse)").matches;
  const creerArret = () => {
    const arret = document.createElement("div");
    arret.className = "arret-couronne";
    if (tactile) document.body.append(arret);
    return arret;
  };
  const libreApres = creerArret();
  // Des arrêts tout le long de la course : avant la couronne (les offres, le
  // déclic), à chaque objet, puis dans le suivi. Ils retiennent l'élan comme
  // ceux de la couronne.
  const paliers = Array.from({ length: CRANS }, (_, i) => positionDe(palier(i), ecran));
  const haltes = [
    0,
    ...ARRETS_AVANT.map((p) => positionDe(p, ecran)),
    ...paliers,
    ...ARRETS_APRES.map((p) => positionDe(p, ecran)),
  ];
  const arrets = [libreApres, ...haltes.map((y) => {
    const arret = creerArret();
    arret.style.top = `${y}px`;
    return arret;
  })];
  function placerPlages() {
    // Au-delà de la course, la page se lit librement.
    libreApres.dataset.plage = "";
    libreApres.style.top = `${total}px`;
    libreApres.style.height = "0";
    libreApres.style.height = `${document.documentElement.scrollHeight - total}px`;
  }
  placerPlages();

  // Le navigateur laisse un élan vif passer par-dessus les arrêts : au doigt,
  // dans la couronne, un geste vaut un objet, quelle que soit sa vitesse.
  const dedans = () => scrollY > paliers[0]! - 8 && scrollY < paliers.at(-1)! + 8;
  // Page agrandie avec les doigts : elle se déplace comme partout ailleurs.
  const agrandie = () => (visualViewport?.scale ?? 1) > 1.01;
  let appui: { x: number; y: number } | undefined;
  /** Le dernier objet demandé, tant que le défilement doux le rejoint. */
  let demande: { rang: number; quand: number } | undefined;
  const surAppui = (e: TouchEvent) => {
    const doigt = e.touches[0]!;
    appui = dedans() && !agrandie() && e.touches.length === 1 ? { x: doigt.clientX, y: doigt.clientY } : undefined;
  };
  const surLever = (e: TouchEvent) => {
    if (!appui) return;
    const geste = appui.y - e.changedTouches[0]!.clientY;
    const travers = appui.x - e.changedTouches[0]!.clientX;
    appui = undefined;
    if (Math.abs(geste) < 30 || Math.abs(travers) > Math.abs(geste)) return;
    const proche = paliers.reduce((n, y, i) => (Math.abs(y - scrollY) < Math.abs(paliers[n]! - scrollY) ? i : n), 0);
    const ici = demande && performance.now() - demande.quand < 600 ? demande.rang : proche;
    const rang = ici + Math.sign(geste);
    // Au-delà du premier ou du dernier, on sort de la couronne.
    const but = paliers[rang] ?? (rang < 0 ? paliers[0]! - ecran - 4 : positionDe(APRES_COURONNE, ecran));
    demande = paliers[rang] === undefined ? undefined : { rang, quand: performance.now() };
    scrollTo({ top: but, behavior: "smooth" });
  };
  const tenir = () => racine.classList.toggle("dans-couronne", dedans() && !agrandie());
  if (tactile) {
    addEventListener("touchstart", surAppui, { passive: true });
    addEventListener("touchend", surLever, { passive: true });
    addEventListener("scroll", tenir, { passive: true });
    visualViewport?.addEventListener("resize", tenir);
    tenir();
  }

  // La barre d'adresse change la hauteur sans rien à remesurer ; seule une
  // largeur nouvelle, le téléphone tourné, refait les mesures.
  let largeur = innerWidth;
  // Un texte à plusieurs moments est centré sur sa hauteur la plus grande : il
  // ne se recentre pas quand un paragraphe en remplace un autre.
  function figer() {
    for (const texte of textes) {
      const siens = [...texte.querySelectorAll<HTMLElement>("[data-moment]")];
      if (!siens.length) continue;
      const caches = siens.filter((m) => m.hasAttribute("data-cache"));
      for (const m of caches) m.removeAttribute("data-cache");
      texte.style.setProperty("--haut-max", `${texte.getBoundingClientRect().height}px`);
      for (const m of caches) m.setAttribute("data-cache", "");
    }
  }

  const surTaille = () => {
    if (innerWidth !== largeur) {
      largeur = innerWidth;
      marge = undefined;
      placerPlages();
    }
    figer();
    relayer();
  };

  let scene: Scene | undefined;
  const arreter = () => {
    scene?.arreter();
    scene = undefined;
    for (const arret of arrets) arret.remove();
    removeEventListener("touchstart", surAppui);
    removeEventListener("touchend", surLever);
    removeEventListener("scroll", tenir);
    visualViewport?.removeEventListener("resize", tenir);
    removeEventListener("resize", surTaille);
    racine.classList.remove("dans-couronne");
    removeEventListener("scroll", relayer);
    racine.classList.remove("avec-scene");
    piste.style.removeProperty("height");
    racine.style.removeProperty("--sortie");
    racine.classList.remove("sortie-native");
    for (const element of [...textes, ...moments]) {
      element.style.removeProperty("--haut-max");
      element.removeAttribute("data-visible");
      element.removeAttribute("data-cache");
    }
  };

  try {
    scene = await demarrer({ toile, progression, zone, police, tropLente: force ? undefined : arreter, legende: (haut, bas) => {
      racine.style.setProperty("--couronne-haut", `${haut}px`);
      racine.style.setProperty("--couronne-bas", `${bas}px`);
    }, pose: (cran) => {
      for (const [i, c] of crans.entries()) c.toggleAttribute("data-visible", i === cran);
    } });
  } catch (erreur) {
    arreter();
    throw erreur;
  }
  if (force) window.sceneAio = scene;

  addEventListener("scroll", relayer, { passive: true });
  figer();
  addEventListener("resize", surTaille, { passive: true });
  toile.addEventListener("webglcontextlost", arreter);
  mouvementReduit.addEventListener("change", (e) => e.matches && arreter());
  // Au clavier, un texte caché qui reçoit le focus se montre.
  for (const texte of textes) {
    texte.addEventListener("focusin", () => {
      if (!scene || texte.hasAttribute("data-visible")) return;
      const nom = texte.dataset.texte!.split(" ")[0] as Texte;
      scrollTo({ top: positionDe(TEXTES[nom][0], ecran), behavior: "instant" });
    });
  }
  // La scène ne dessine que lorsqu'elle se voit.
  const regler = () => scene?.marche(!document.hidden && piste.getBoundingClientRect().bottom > 0);
  addEventListener("scroll", regler, { passive: true });
  document.addEventListener("visibilitychange", regler);
}

if (document.readyState === "complete") void lancer();
else addEventListener("load", () => void lancer(), { once: true });
