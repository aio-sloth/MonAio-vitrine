// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// La première scène : les outils éparpillés écrasent Aïo, forment une
// couronne autour de lui, puis entrent un à un dans le suivi des candidatures. Les textes
// restent en HTML.
import {
  AmbientLight, CanvasTexture, DirectionalLight, DoubleSide, Group, HemisphereLight, MathUtils,
  Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene as Monde,
  SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";
import { CANDIDATURES, type Candidature } from "../lib/accueil/candidatures.js";
import { creerAio, RAYON, UNITE } from "./aio.js";
import { creerAnnuaire } from "./annuaire.js";
import { creerCarte, type Carte } from "./cartes.js";
import { CHUTES, COURONNE, cranVise, DECLIC, ecrans, entree, FILE, FIN, SUIVI, TEXTES, TOUR } from "./deroule.js";
import type { Expression } from "./expressions.js";
import { ENCRE, FAMILLES, OUTILS, PILE, type Famille, type Plume } from "./outils.js";

const { lerp, clamp, smoothstep, damp } = MathUtils;
const part = (v: number, [a, b]: readonly [number, number]) => clamp((v - a) / (b - a), 0, 1);
const passe = (v: number, [a, b]: readonly [number, number]) => smoothstep(v, a, b);

export type Rect = { x0: number; y0: number; x1: number; y1: number };
/** Les rectangles à l'écran, en pixels de la fenêtre. */
export type Releve = {
  aio: Rect;
  symboles: Rect[];
  cartes: Rect[];
  /** La part des yeux et de la bouche qu'une carte cache. */
  visageCache: number;
};
export type Scene = {
  marche(oui: boolean): void;
  arreter(): void;
  releve(): Releve;
  /** Provoque une collision, pour vérifier que le contrôle la voit. */
  temoin(collision: "visage" | "texte" | null): void;
};

type Options = {
  toile: HTMLCanvasElement;
  progression: () => number;
  zone: () => Rect;
  police: string;
  /** Appelée si la scène reste trop lente après avoir baissé sa définition. */
  tropLente?: (() => void) | undefined;
  /** Où se trouve, à l'écran, le haut et le bas de l'objet de devant. */
  legende?: ((haut: number, bas: number) => void) | undefined;
  /** L'objet de devant une fois en place, ou -1 : son titre se montre. */
  pose?: ((cran: number) => void) | undefined;
};

// Le sol : les objets en désordre y sont couchés.
const PENTE = 1.13;
const auSol = (u: number, v: number) => new Vector3(u, -2.15 + v * Math.cos(PENTE), -v * Math.sin(PENTE));
const NORMALE = new Vector3(0, Math.sin(PENTE), Math.cos(PENTE));
const DEVANT = 6.6; // la profondeur d'Aïo, devant toutes les cartes
const ROTATION = 0.6;
const SECOUSSE = 0.3;
const SAUTS: [number, number][] = [[-0.34, 0.16], [0.3, -0.12], [-0.12, -0.15], [0.36, 0.2], [-0.3, -0.05], [0.14, 0.22]];

// Le suivi : chaque famille d'outils y écrit sa part, ligne par ligne.
const LARGEUR = 4.7;
const HAUT_LIGNE = 1.22;
const HAUT_TITRE = 0.66;
const Y_TITRE = 3.45;
const yLigne = (i: number) => 2.37 - i * 1.4;
const PARTS: Record<Famille, (p: Plume, c: Candidature, l: number) => void> = {
  onglets: ({ ecrire }, c, l) => ecrire(c.poste, 38, 76, 56, 700, ENCRE, l - 400),
  annuaire: ({ ecrire }, c, l) => ecrire(`${c.entreprise}. ${c.canal}.`, 38, 142, 46, 400, "#454e5c", l - 76),
  tableur: ({ g, ecrire }, c, l) => {
    g.font = "700 40px system-ui";
    const largeur = g.measureText(c.etat).width + 52;
    g.strokeStyle = "#9aa2ae";
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(l - 32 - largeur, 28, largeur, 64, 32);
    g.stroke();
    ecrire(c.etat, l - 32 - largeur + 26, 74, 40, 700, ENCRE, largeur - 40);
  },
  agenda: ({ ecrire }, c, l) => ecrire(c.suite, 38, 208, 48, 700, ENCRE, l - 76),
  cv: ({ ecrire }, c, l) => {
    if (c.note) ecrire(c.note, 38, 268, 42, 400, "#454e5c", l - 76);
  },
};

function flou(interieur: string, exterieur: string) {
  const toile = document.createElement("canvas");
  toile.width = toile.height = 128;
  const g = toile.getContext("2d")!;
  const degrade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  degrade.addColorStop(0, interieur);
  degrade.addColorStop(0.55, interieur);
  degrade.addColorStop(1, exterieur);
  g.fillStyle = degrade;
  g.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(toile);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// La couronne, vue d'un peu au-dessus : Aïo au milieu, le besoin de devant
// en bas, en grand. `c` est le cosinus de l'angle : 1 devant, -0,81 au fond.
const CENTRE = 0.9;
const DEVANT_Y = -2.5;
const hauteurCouronne = (c: number) =>
  c > 0.31 ? lerp(0.7, DEVANT_Y, (c - 0.31) / 0.69) : lerp(3.4, 0.7, (c + 0.81) / 1.12);

export async function demarrer({ toile, progression, zone, police, tropLente, legende, pose }: Options): Promise<Scene> {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: "high-performance" });
  let definition = Math.min(devicePixelRatio, 2.75);
  rendu.setPixelRatio(definition);
  const monde = new Monde();
  const camera = new PerspectiveCamera(35, 1, 0.1, 80);
  camera.position.set(0, 0, 16);
  const soleil = new DirectionalLight(0xfff4ec, 1.7);
  soleil.position.set(-3, 6, 8);
  monde.add(new AmbientLight(0xffffff, 1.25), new HemisphereLight(0xfff6f0, 0x5a2a45, 0.5), soleil);
  const plateau = new Group();
  monde.add(plateau);
  const anisotropie = Math.min(8, rendu.capabilities.getMaxAnisotropy());

  const vues = new Set<Famille>();
  const objets = OUTILS.map((outil, i) => {
    const premier = !vues.has(outil.famille);
    vues.add(outil.famille);
    const carte = outil.pageDroite
      ? creerAnnuaire(plateau, outil.l, outil.h, [outil.dessin, outil.pageDroite], police, anisotropie)
      : creerCarte(plateau, outil.l, outil.h, [outil.dessin], police, anisotropie);
    return { ...outil, i, premier, carte };
  });
  const titre = creerCarte(plateau, LARGEUR, HAUT_TITRE, [(p) => p.ecrire("Suivi des candidatures", 38, 104, 60, 800)], police, anisotropie);
  const lignes = CANDIDATURES.map((c) =>
    creerCarte(plateau, LARGEUR, HAUT_LIGNE, FAMILLES.map((f) => (p: Plume, l: number) => PARTS[f](p, c, l)), police, anisotropie),
  );
  const suivi: Carte[] = [titre, ...lignes];
  const cartes: Carte[] = [...objets.map((o) => o.carte), ...suivi];

  const aio = await creerAio();
  plateau.add(aio.racine);

  const plan = new PlaneGeometry(1, 1);
  const ombre = (texture: CanvasTexture, l: number, h: number) => {
    const maille = new Mesh(plan, new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide }));
    maille.scale.set(l, h, 1);
    maille.renderOrder = -1;
    plateau.add(maille);
    return maille;
  };
  const noir = flou("rgba(0,0,0,0.55)", "rgba(0,0,0,0)");
  const tapis = ombre(flou("rgba(255,200,222,0.085)", "rgba(255,200,222,0)"), 15, 13);
  tapis.position.copy(auSol(0, 0.6)).addScaledVector(NORMALE, -0.45);
  tapis.rotation.x = -PENTE;
  tapis.renderOrder = -2;
  const ombresSol = objets.map((o) => ombre(noir, o.l * 1.1, o.h * 1.35));
  const ombreAio = ombre(noir, 4.2, 2.6);

  let l = 0;
  let h = 0;
  let large = true;
  function cadrer() {
    const largeur = toile.clientWidth;
    const hauteur = toile.clientHeight;
    if (largeur === l && hauteur === h) return;
    l = largeur;
    h = hauteur;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    large = l >= 900;
  }

  const pointeur = { x: 0, y: 0 };
  const suivre = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointeur.x = e.clientX / innerWidth - 0.5;
    pointeur.y = e.clientY / innerHeight - 0.5;
  };
  addEventListener("pointermove", suivre, { passive: true });

  let libre: Rect | undefined;
  const poses = CHUTES.map(() => 0);
  const choc = { force: 0, age: 9 };
  let ecrase = 0;
  let premiereImage = true;
  let p = progression();
  let avant = performance.now();
  let temps = 0;
  let regard = 0;
  let cran = cranVise(p);
  let sauts = 0;
  let images = 0;
  let debut = avant;
  let lentes = 0;
  let molles = 0;
  let secondes = 0;
  let anime = true;
  let demande = 0;
  let collision: "visage" | "texte" | null = null;

  /** Ramène un point à une profondeur donnée sans le déplacer à l'écran. */
  function aLaProfondeur(point: Vector3, oeil: Vector3, profondeur: number) {
    const k = (oeil.z - profondeur) / oeil.z;
    point.sub(oeil).multiplyScalar(k).add(oeil);
    return k;
  }

  function image(maintenant: number) {
    demande = requestAnimationFrame(image);
    // À peu d'images par seconde, l'animation suit encore le temps réel.
    const dt = clamp((maintenant - avant) / 1000, 0, 0.25);
    avant = maintenant;
    temps += dt;
    cadrer();
    p = damp(p, progression(), 12, dt);

    const aligne = part(p, COURONNE);
    const vise = cranVise(progression());
    cran = damp(cran, vise, 10, dt);
    // Le titre prend le relais du texte d'avant, et le tient jusqu'au suivant.
    const enCouronne = p >= TEXTES.dispersion[1] && p < TOUR[1];
    // Arrivé, pas de passage : sinon la carte, encore en route, couvre le titre.
    pose?.(enCouronne && Math.abs(cran - vise) < 0.03 ? vise : -1);
    const enFile = passe(p, FILE);
    const rassemble = smoothstep(p, DECLIC[1], COURONNE[1]);
    const vols = Object.fromEntries(FAMILLES.map((f, i) => [f, part(p, entree(i))])) as Record<Famille, number>;
    const expression: Expression = p < DECLIC[0] ? "submerge" : p < DECLIC[1] ? "declic" : p < TOUR[1] ? "emerveille" : p >= FIN ? "soulage" : "concentre";

    // Le poids : un objet de plus à chaque seuil, qui tombe dans le temps.
    const niveau = smoothstep(p, ecrans(0.15), ecrans(1.7));
    CHUTES.forEach((seuil, i) => {
      const but = p >= seuil ? 1 : 0;
      const ancien = poses[i]!;
      poses[i] = premiereImage ? but : clamp(ancien + (but ? dt : -dt) / 0.5, 0, 1);
      // Seule une arrivée secoue : ni la remontée, ni l'arrivée au milieu de la page.
      if (!premiereImage && expression === "submerge" && ancien < 1 && poses[i] === 1) {
        choc.force = 0.45 + (0.55 * i) / (CHUTES.length - 1);
        choc.age = 0;
      }
    });
    const charge = poses.reduce((n, v) => n + v ** 3, 0) / poses.length;
    const poidsVise = expression === "submerge" ? 0.75 * charge + 0.25 * niveau : 0;
    ecrase = premiereImage ? poidsVise : damp(ecrase, poidsVise, expression === "submerge" ? 5 : 11, dt);
    premiereImage = false;
    choc.age += dt;
    const secousse = choc.age < 0.45 ? choc.force * Math.exp(-choc.age * 10) : 0;

    // La scène tient dans l'espace que le texte laisse libre. Elle le cède
    // aussitôt, et le reprend en douceur.
    const hauteurVue = 2 * 16 * Math.tan(MathUtils.degToRad(17.5));
    const unite = hauteurVue / h;
    const z = zone();
    if (!libre) libre = { ...z };
    for (const k of ["x0", "y0", "x1", "y1"] as const) {
      const cede = k.endsWith("0") ? z[k] > libre[k] : z[k] < libre[k];
      libre[k] = cede ? z[k] : damp(libre[k], z[k], 6, dt);
    }
    // [largeur, hauteur, centre vertical] du désordre, de la couronne, du suivi.
    type Cadre = [number, number, number];
    const desordre: Cadre = large ? [12, 7.8, -1.2] : [6.3, 8.6, -1.55];
    const couronne: Cadre = large ? [11, 9.2, -0.3] : [5.8, 9.2, -0.3];
    // Debout, la file passe au-dessus du suivi, qui prend toute la largeur ;
    // la file partie, le suivi et Aïo reprennent la place qu'elle laisse.
    const reprise = smoothstep(p, ecrans(5.15), ecrans(5.4));
    const final: Cadre = large ? [8.4, 7.95, 0] : [5.05, lerp(9.5, 8, reprise), lerp(0.45, -0.25, reprise)];
    const melange = (k: 0 | 1 | 2) => lerp(desordre[k], lerp(couronne[k], final[k], enFile), rassemble);
    const echelle = Math.max(0.01, Math.min(((libre.x1 - libre.x0) * unite) / melange(0), ((libre.y1 - libre.y0) * unite) / melange(1)));
    plateau.scale.setScalar(echelle);
    plateau.position.set(((libre.x0 + libre.x1) / 2 - l / 2) * unite, (h / 2 - (libre.y0 + libre.y1) / 2) * unite - melange(2) * echelle, 0);
    if (collision === "texte") plateau.position.x -= (l / 2) * unite;
    plateau.position.y -= secousse * Math.cos(choc.age * 42) * SECOUSSE * echelle;
    plateau.position.x += secousse * Math.sin(choc.age * 57) * SECOUSSE * 0.35 * echelle;
    plateau.rotation.y = damp(plateau.rotation.y, pointeur.x * 0.06 * (1 - rassemble), 8, dt);
    plateau.rotation.x = damp(plateau.rotation.x, pointeur.y * 0.03 * (1 - rassemble), 8, dt);

    const surLEcran = (y: number) => h / 2 - (plateau.position.y + y * echelle) / unite;
    const demi = large ? 1.1 : 0.99;
    legende?.(surLEcran(DEVANT_Y + demi), surLEcran(DEVANT_Y - demi));

    const rayonX = large ? 4.4 : 2.1;

    // Aïo : au milieu du tas, au centre de la couronne, puis à côté du suivi.
    const ax = lerp(0, large ? 2.95 : 0, enFile);
    const ay = lerp(lerp(-1.45, CENTRE, smoothstep(rassemble, 0.3, 1)), large ? -2.75 : -3.35, enFile) + Math.sin(temps * 1.57) * 0.03;
    const taille = lerp(lerp(large ? 1.56 : 1.32, 1, rassemble), 0.6, enFile);
    const xSuivi = large ? -0.9 : 0;
    const largeurSol = large ? 1 : 0.46;

    let enVol = 0;
    let poidsEnVol = 0;
    for (const o of objets) {
      const [su, sv, tour, debout, haut] = o.sol;
      const sol = auSol(su * largeurSol, sv);
      const pos = sol.clone().addScaledVector(NORMALE, haut + o.i * 0.012);
      let echelleObjet = large ? 0.95 : 0.76;
      let opacite = 1;

      // 1. Du sol à la couronne : les doubles rejoignent le premier.
      const a = smoothstep(aligne, o.i * 0.02, 0.8 + o.i * 0.02);
      const rang = FAMILLES.indexOf(o.famille);
      const angle = ((rang - cran) * Math.PI * 2) / FAMILLES.length;
      const c = Math.cos(angle);
      const devant = smoothstep(c, 0.45, 1);
      pos.lerp(new Vector3(Math.sin(angle) * rayonX, hauteurCouronne(c), c * 0.5 - (o.premier ? 0 : 0.5)), a);
      pos.z += Math.sin(a * Math.PI) * 0.9;
      const petit = Math.min(1.5 / o.l, 1.1 / o.h) * (large ? 1.4 : 0.95) * (0.9 + 0.1 * c);
      const grand = Math.min(3.2 / o.l, 2.2 / o.h) * (large ? 1 : 0.9);
      echelleObjet = lerp(echelleObjet, lerp(petit, grand, devant), a);
      if (!o.premier) opacite *= 1 - smoothstep(a, 0.75, 1);
      // Au fond de la couronne, l'objet s'efface un peu.
      else opacite *= lerp(1, lerp(0.55, 1, devant), a * (1 - passe(p, FILE)));

      // 2. La file, à côté du suivi.
      const f = passe(p, [FILE[0] + o.i * 0.002, FILE[1] + o.i * 0.002]);
      const place = large
        ? new Vector3(2.75, 3.2 - rang * 1.16, o.premier ? 0 : -0.5)
        : new Vector3((rang - 2) * 0.98, 4.65, o.premier ? 0 : -0.5);
      pos.lerp(place, f);
      echelleObjet = lerp(echelleObjet, large ? Math.min(1.7 / o.l, 1 / o.h) : Math.min(0.88 / o.l, 0.8 / o.h), f);

      // 3. Dans le suivi, chacune à son tour.
      const v = smoothstep(vols[o.famille], 0, 0.9);
      pos.lerp(new Vector3(xSuivi + (rang - 2) * 0.35, yLigne((rang + 1) % 4), 0.5), v);
      pos.z += Math.sin(v * Math.PI) * 0.8;
      echelleObjet = lerp(echelleObjet, 0.3, smoothstep(v, 0.35, 1));
      opacite *= 1 - smoothstep(v, 0.68, 0.98);

      const dressee = Math.max(a, f, v);
      const { noeud } = o.carte;
      noeud.position.copy(pos);
      // Les objets au sol sautent sous le choc.
      if (secousse > 0 && aligne === 0) {
        noeud.position.addScaledVector(NORMALE, secousse * Math.max(0, Math.sin(choc.age * 24 - o.i * 0.35)) * 0.34);
      }
      noeud.rotation.set(-PENTE * (1 - debout) * (1 - dressee), (su > 0 ? -0.2 : 0.2) * (1 - dressee) * debout, tour * (1 - dressee));
      noeud.scale.setScalar(echelleObjet);
      o.carte.regler(opacite, dressee);
      for (const couche of o.carte.couches) couche.opacity = opacite;

      const ombreSol = ombresSol[o.i]!;
      ombreSol.position.copy(sol).addScaledVector(NORMALE, -0.1 + o.i * 0.004);
      ombreSol.rotation.set(-PENTE, 0, tour);
      ombreSol.material.opacity = (1 - smoothstep(dressee, 0, 0.45)) * (1 - debout * 0.6);
      const bouge = Math.sin(v * Math.PI);
      enVol += pos.x * bouge;
      poidsEnVol += bouge;
    }

    // Le suivi : le cadre arrive, puis chaque famille y écrit sa part.
    const monte = passe(p, SUIVI);
    suivi.forEach((carte, i) => {
      const a = smoothstep(monte, i * 0.1, 0.55 + i * 0.1);
      carte.noeud.position.set(xSuivi, (i ? yLigne(i - 1) : Y_TITRE) - (1 - a) * 0.5, -0.1);
      carte.regler(a, 1);
      if (i === 0) carte.couches[0]!.opacity = a;
      else FAMILLES.forEach((famille, j) => (carte.couches[j]!.opacity = a * smoothstep(vols[famille], 0.62 + i * 0.03, 0.88 + i * 0.03)));
    });

    // Aïo est avancé vers la caméra : aucune carte ne passe devant son visage.
    aio.racine.position.set(ax, ay, 0);
    plateau.updateMatrixWorld(true);
    const oeil = plateau.worldToLocal(camera.position.clone());
    const k = aLaProfondeur(aio.racine.position, oeil, DEVANT);
    aio.racine.scale.setScalar(taille * k);
    plateau.updateMatrixWorld(true);
    // Loin du centre de l'image, la perspective étire une boule : on compense en largeur.
    const vers = aio.racine.getWorldPosition(new Vector3()).sub(camera.position);
    aio.racine.scale.x *= Math.cos(Math.atan2(vers.x, -vers.z)) / Math.cos(Math.atan2(vers.y, -vers.z));
    ombreAio.position.set(ax, ay - RAYON * taille, 0);
    ombreAio.rotation.set(-PENTE, 0, 0);
    ombreAio.scale.set(3.6 * taille, 2.2 * taille, 1);
    ombreAio.material.opacity = 1 - enFile * 0.5;

    const visee = poidsEnVol > 0 ? clamp((enVol / poidsEnVol - ax) / 2.5, -1, 1) * Math.min(1, poidsEnVol) : 0;
    regard = damp(regard, expression === "concentre" ? visee : 0, 5, dt);
    let lacet = pointeur.x * 0.3;
    let tangage = pointeur.y * 0.18;
    let vitesse = 4;
    if (expression === "submerge") {
      sauts += dt * 1.1;
      const [x, y] = SAUTS[Math.floor(sauts) % SAUTS.length]!;
      lacet += x;
      tangage += y;
      vitesse = 7;
    } else if (expression === "concentre") {
      lacet += regard * 0.3;
      tangage += 0.12;
    } else if (expression === "soulage") lacet -= 0.18;
    // Émerveillé, il suit des yeux l'objet qui arrive, comme d'en haut.
    const arrivee = Math.round(cran) - cran;
    if (expression === "emerveille") {
      regard = damp(regard, clamp(arrivee * 2.5, -1, 1), 10, dt);
      lacet = regard * 0.5 + pointeur.x * 0.1;
      tangage = 0.42;
      vitesse = 6;
      aio.racine.position.y += Math.max(0, Math.sin(Math.min(1, Math.abs(arrivee) * 2) * Math.PI)) * 0.18 * taille * k;
    }
    aio.tete.rotation.y = damp(aio.tete.rotation.y, lacet * ROTATION, vitesse, dt);
    aio.tete.rotation.x = damp(aio.tete.rotation.x, tangage * ROTATION, vitesse, dt);
    aio.animer(expression, { dt, temps, regard: regard * 4, niveau, ecrase: ecrase + secousse * 0.16 * Math.max(0, Math.cos(choc.age * 20)) });

    // Les objets tombés se posent sur sa tête, au-dessus de ses yeux.
    plateau.updateMatrixWorld(true);
    const sommet = plateau.worldToLocal(aio.corps.localToWorld(new Vector3(0, RAYON, 0)));
    sommet.sub(oeil).multiplyScalar(1 / k).add(oeil);
    let etage = sommet.y - 0.1;
    PILE.forEach(({ objet, dx, tour }, rang) => {
      const o = objets[objet]!;
      const echellePile = (large ? 0.6 : 0.5) * Math.min(1, 1.5 / o.h);
      const cible = new Vector3(lerp(sommet.x, ax, 0.7) + dx, etage + (o.h * echellePile) / 2, 0);
      etage += o.h * echellePile * 0.55;
      const kk = aLaProfondeur(cible, oeil, DEVANT + 2.2 + rang * 0.05);
      const chute = poses[rang]! ** 2; // accélère en tombant
      const parti = smoothstep(aligne, 0, 0.4);
      const pris = chute * (1 - parti);
      if (pris <= 0) return;
      const { noeud } = o.carte;
      noeud.position.lerp(cible, pris);
      noeud.position.y += Math.sin(chute * Math.PI) * 0.7 * (1 - parti);
      noeud.rotation.set(lerp(noeud.rotation.x, 0, pris), lerp(noeud.rotation.y, 0, pris), lerp(noeud.rotation.z, tour, pris));
      noeud.scale.setScalar(lerp(noeud.scale.x, echellePile * kk, pris));
      ombresSol[o.i]!.material.opacity *= 1 - pris;
    });

    if (collision === "visage") {
      const { noeud } = objets[0]!.carte;
      noeud.position.copy(aio.racine.position).lerp(oeil, 0.2);
      noeud.rotation.set(0, 0, 0);
      noeud.scale.setScalar(1);
      objets[0]!.carte.regler(1, 1);
    }

    rendu.render(monde, camera);

    images++;
    if (maintenant - debut >= 1000) {
      const parSeconde = (images * 1000) / (maintenant - debut);
      images = 0;
      debut = maintenant;
      // Les premières secondes, le chargement pèse : elles ne jugent rien.
      if (++secondes > 2) {
        lentes = parSeconde < 24 ? lentes + 1 : 0;
        molles = parSeconde < 42 ? molles + 1 : 0;
        if (molles >= 2 && definition > 1) {
          definition = Math.max(1, definition - 0.35);
          rendu.setPixelRatio(definition);
          molles = lentes = 0;
          l = 0;
        } else if (lentes >= 4) tropLente?.();
      }
    }
  }

  function marche(oui: boolean) {
    if (oui === anime) return;
    anime = oui;
    if (oui) {
      avant = debut = performance.now();
      images = 0;
      demande = requestAnimationFrame(image);
    } else cancelAnimationFrame(demande);
  }
  cadrer();
  demande = requestAnimationFrame(image);

  function releve(): Releve {
    monde.updateMatrixWorld(true);
    const bord = toile.getBoundingClientRect();
    const aLEcran = (points: Vector3[]): Rect => {
      const r = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      for (const point of points) {
        point.project(camera);
        const x = bord.left + ((point.x + 1) / 2) * l;
        const y = bord.top + ((1 - point.y) / 2) * h;
        r.x0 = Math.min(r.x0, x);
        r.x1 = Math.max(r.x1, x);
        r.y0 = Math.min(r.y0, y);
        r.y1 = Math.max(r.y1, y);
      }
      return r;
    };
    const silhouette = () => {
      const sommets = aio.crane.geometry.getAttribute("position");
      return aLEcran(Array.from({ length: sommets.count }, (_, i) => new Vector3().fromBufferAttribute(sommets, i).applyMatrix4(aio.crane.matrixWorld)));
    };
    const visibles = cartes.filter((c) => c.noeud.visible);
    const rayon = new Raycaster();
    const blocs = visibles.map((c) => c.bloc);
    let points = 0;
    let caches = 0;
    // Les yeux et la bouche : une grille de points, un rayon par point.
    for (let i = 0; i <= 12; i++) {
      for (let j = 0; j <= 10; j++) {
        const x = (-60 + i * 10) * UNITE;
        const y = (28 - j * 8.6) * UNITE;
        const cible = new Vector3(x, y, aio.surface(x, y)).applyMatrix4(aio.tete.matrixWorld);
        const direction = cible.clone().sub(camera.position);
        const distance = direction.length();
        rayon.set(camera.position, direction.normalize());
        const touche = rayon.intersectObjects(blocs, false)[0];
        points++;
        if (touche && touche.distance < distance - 0.01) caches++;
      }
    }
    return {
      aio: silhouette(),
      symboles: aio.symbolesVisibles().map((s) =>
        aLEcran([[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, y]) => new Vector3(x, y, 0).applyMatrix4(s.matrixWorld))),
      ),
      cartes: visibles.map((c) => aLEcran(c.coins())),
      visageCache: caches / points,
    };
  }

  return {
    marche,
    releve,
    temoin: (nouvelle) => (collision = nouvelle),
    arreter() {
      marche(false);
      removeEventListener("pointermove", suivre);
      rendu.dispose();
    },
  };
}
