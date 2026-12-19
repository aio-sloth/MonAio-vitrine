// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les étapes de la barre d'avancement. Sans ce script, la page montre la
// liste et le texte de chaque étape. Avec lui, chaque ligne devient un
// bouton, le texte se range, et l'étape s'ouvre au premier plan dans une
// fiche, qui se ferme par la croix, Échap, un clic à côté ou le retour
// d'Android. Le focus revient à la ligne, et la page ne bouge pas.

declare global {
  interface Window {
    /** Posé par les tests : ouvrir la couture des rectangles. */
    forcerScene?: boolean;
    /** La couture des tests : les rectangles de la saynète ouverte. */
    saynetes?: Saynetes;
  }
}

type Rect = { x0: number; y0: number; x1: number; y1: number };
type Saynetes = {
  /** Aïo en chantier (s'il y est) et les objets de la saynète, à l'écran. */
  releve(): { aio: Rect | null; objets: Rect[] };
  /** Pose la figure sur le récit, pour vérifier que le contrôle voit la collision. */
  temoin(collision: "texte" | null): void;
};

const racine = document.documentElement;
const fiche = document.querySelector<HTMLDialogElement>("[data-fiche]");
const dedans = fiche?.querySelector<HTMLElement>("[data-dedans]");
const chantier = document.querySelector<HTMLTemplateElement>("[data-chantier]");
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const glisse = { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" };

let ligne: HTMLElement | undefined;
let enFermeture = false;

const cadre = (r: DOMRect, opacity: number) => ({
  top: `${r.top}px`,
  left: `${r.left}px`,
  width: `${r.width}px`,
  height: `${r.height}px`,
  opacity,
});

/** Le texte d'une étape, mis en forme pour la fiche : titre, avancement, image et récit. */
function contenu(li: HTMLElement, nom: string, etat: string): HTMLElement[] {
  const detail = li.querySelector<HTMLElement>("[data-detail]")!.cloneNode(true) as HTMLElement;
  const titre = document.createElement("h3");
  titre.id = "fiche-titre";
  titre.textContent = nom;
  const situe = document.createElement("p");
  situe.className = "situe";
  situe.textContent = etat;

  const image = detail.querySelector("figure") ?? (chantier?.content.firstElementChild?.cloneNode(true) as HTMLElement | undefined);
  if (image) {
    // Une scène qui bouge se met en pause (WCAG 2.2.2) ; une saynète se rejoue.
    const legende = image.querySelector("figcaption") ?? image.appendChild(document.createElement("figcaption"));
    const bouton = (donnee: string, texte: string) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset[donnee] = "";
      b.textContent = texte;
      return b;
    };
    const commandes = document.createElement("span");
    commandes.className = "commandes";
    commandes.append(bouton("pause", "Pause"));
    if (image.querySelector("[data-plateau]")) commandes.append(bouton("revoir", "Rejouer"));
    legende.append(commandes);
  }
  const blocs = document.createElement("div");
  blocs.className = "blocs";
  blocs.append(...[image, detail.querySelector(".recit")].filter((n): n is Element => !!n));
  return [titre, detail.querySelector<HTMLElement>("[data-jalons]")!, situe, blocs];
}

function ouvrir(li: HTMLElement, depuis: HTMLElement, nom: string, etat: string) {
  if (!fiche || !dedans) return;
  ligne = depuis;
  enFermeture = false;
  dedans.replaceChildren(...contenu(li, nom, etat));
  const petit = depuis.getBoundingClientRect();
  fiche.removeAttribute("data-ouverte");
  fiche.showModal();
  dedans.scrollTop = 0;
  if (calme.matches) return void fiche.setAttribute("data-ouverte", "");
  // La saynète attend la fin du zoom pour se jouer.
  const zoom = fiche.animate([cadre(petit, 0.35), cadre(fiche.getBoundingClientRect(), 1)], glisse);
  zoom.onfinish = zoom.oncancel = () => fiche.setAttribute("data-ouverte", "");
  dedans.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 180, fill: "backwards" });
}

// Elle rentre dans sa ligne avant de se fermer.
function fermer() {
  if (!fiche?.open || enFermeture) return;
  if (calme.matches || !ligne || !dedans) return fiche.close();
  enFermeture = true;
  fiche.toggleAttribute("data-ferme", true);
  dedans.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" });
  const retour = fiche.animate(
    [cadre(fiche.getBoundingClientRect(), 1), cadre(ligne.getBoundingClientRect(), 0.2)],
    { ...glisse, fill: "forwards" },
  );
  retour.onfinish = () => {
    fiche.close();
    for (const a of [...fiche.getAnimations(), ...dedans.getAnimations()]) a.cancel();
  };
}

function demarrer(fiche: HTMLDialogElement) {
  // Chaque ligne devient un bouton, qui garde son texte et son titre.
  for (const li of document.querySelectorAll<HTMLElement>("[data-etape]")) {
    const texte = li.querySelector<HTMLElement>("[data-ligne]")!;
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = texte.className;
    for (const { name, value } of texte.attributes) bouton.setAttribute(name, value);
    bouton.setAttribute("aria-haspopup", "dialog");
    bouton.append(...texte.childNodes);
    texte.replaceWith(bouton);
    const nom = bouton.querySelector(".nom")!.textContent!;
    const etat = bouton.querySelector(".etat")!.textContent!;
    bouton.addEventListener("click", () => ouvrir(li, bouton, nom, etat));
  }

  fiche.addEventListener("close", () => {
    enFermeture = false;
    fiche.removeAttribute("data-ferme");
    fiche.removeAttribute("data-ouverte");
    ligne?.focus({ preventScroll: true });
  });
  // Échap et le retour d'Android.
  fiche.addEventListener("cancel", (ev) => {
    ev.preventDefault();
    fermer();
  });
  // À côté : le voile appartient au dialogue, on compare le point touché à son cadre.
  let departDehors = false;
  const dehors = (ev: MouseEvent) => {
    const r = fiche.getBoundingClientRect();
    return ev.target === fiche && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom);
  };
  fiche.addEventListener("pointerdown", (ev) => {
    departDehors = dehors(ev);
  });
  fiche.addEventListener("click", (ev) => {
    if (departDehors && dehors(ev)) fermer();
    const cible = ev.target as Element;
    if (cible.closest("[data-fermer]")) fermer();
    const figure = fiche.querySelector<HTMLElement>(".scene");
    // Le bouton, pas la figure : en pause, la figure porte aussi `data-pause`.
    const pause = cible.closest("button[data-pause]");
    if (pause && figure) pause.textContent = figure.toggleAttribute("data-pause") ? "Reprendre" : "Pause";
    const plateau = cible.closest("[data-revoir]") && fiche.querySelector("[data-plateau]");
    // Rejouer : des copies neuves relancent les animations, hors pause.
    if (plateau && figure) {
      figure.removeAttribute("data-pause");
      figure.querySelector("button[data-pause]")!.textContent = "Pause";
      plateau.replaceChildren(...[...plateau.children].map((c) => c.cloneNode(true)));
    }
  });
  // Le texte se range : la fiche le montre. Un appareil qui peine, ou qui
  // économise les données, voit chaque saynète posée, comme avec moins d'animations.
  const n = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (n.connection?.saveData || (n.deviceMemory !== undefined && n.deviceMemory <= 2)) racine.classList.add("calme");
  racine.classList.add("avec-fiches");
  if (window.forcerScene) window.saynetes = couture(fiche);
}

function couture(fiche: HTMLDialogElement): Saynetes {
  const rect = (e: Element): Rect => {
    const b = e.getBoundingClientRect();
    return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom };
  };
  return {
    releve: () => {
      const aio = fiche.querySelector("[data-aio]");
      return {
        aio: aio ? rect(aio) : null,
        objets: [...fiche.querySelectorAll("[data-plateau] > *")].map(rect),
      };
    },
    temoin: (collision) => {
      const figure = fiche.querySelector<HTMLElement>(".scene");
      const recit = fiche.querySelector(".recit");
      if (!figure || !recit) return;
      figure.style.translate = "";
      if (!collision) return;
      const f = figure.getBoundingClientRect();
      const r = recit.getBoundingClientRect();
      figure.style.translate = `${r.left - f.left}px ${r.top - f.top}px`;
    },
  };
}

if (fiche && dedans) demarrer(fiche);
