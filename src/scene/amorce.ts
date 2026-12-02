// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le seul script que reçoit tout visiteur de l'Accueil. Le texte et le
// contact sont déjà lisibles : il décide ensuite si la 3D se charge. Sans
// elle, la page reste la version en texte, chaque scène à l'état rangé.
import { course as mesures, positionDe, progressionA, TEXTES, type Texte } from "./deroule.js";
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
  const ecran = innerHeight;
  const { total } = mesures(ecran);
  const course = () => total;
  const progression = () => progressionA(scrollY, ecran);
  const dans = (p: number, nom: Texte) => p >= TEXTES[nom][0] && p < TEXTES[nom][1];

  function relayer() {
    const p = progression();
    // Au-delà de la course, la scène part avec la page.
    racine.style.setProperty("--sortie", `${Math.min(0, course() - scrollY)}px`);
    for (const texte of textes) {
      const noms = texte.dataset.texte!.split(" ") as Texte[];
      texte.toggleAttribute("data-visible", noms.some((nom) => dans(p, nom)));
    }
    for (const moment of moments) {
      moment.toggleAttribute("data-cache", !dans(p, moment.dataset.moment as Texte));
    }
  }

  // L'espace libre pour la scène : à droite du texte, ou dessous sur écran étroit.
  function zone() {
    const cadre = toile!.getBoundingClientRect();
    const large = cadre.width >= 900;
    const bas = (repere?.getBoundingClientRect().top ?? cadre.bottom) - cadre.top - 12;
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
    return large
      ? { x0: droite + 24, y0: 40, x1: cadre.width - 24, y1: bas }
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

  let scene: Scene | undefined;
  const arreter = () => {
    scene?.arreter();
    scene = undefined;
    removeEventListener("scroll", relayer);
    racine.classList.remove("avec-scene");
    piste.style.removeProperty("height");
    racine.style.removeProperty("--sortie");
    for (const element of [...textes, ...moments]) {
      element.removeAttribute("data-visible");
      element.removeAttribute("data-cache");
    }
  };

  try {
    scene = await demarrer({ toile, progression, zone, police, tropLente: force ? undefined : arreter });
  } catch (erreur) {
    arreter();
    throw erreur;
  }
  if (force) window.sceneAio = scene;

  addEventListener("scroll", relayer, { passive: true });
  addEventListener("resize", relayer, { passive: true });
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
