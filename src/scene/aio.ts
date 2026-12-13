// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Aïo en volume : une tête ronde produite par le code, sans bras, le visage
// dessiné à plat sur sa surface.
import {
  CanvasTexture, DataTexture, Group, LinearFilter, MathUtils, Mesh, MeshBasicMaterial,
  MeshToonMaterial, PlaneGeometry, RedFormat, RingGeometry, SphereGeometry, SRGBColorSpace,
  TorusGeometry,
} from "three";
import { BOUCHES, SYMBOLES, visage, YEUX, type Expression } from "./expressions.js";

const { clamp, smoothstep, damp } = MathUtils;
/** Une unité du dessin, en unités de la scène. */
export const UNITE = 0.0125;
export const RAYON = 96 * UNITE;
const TOURS = 24;
const IMAGES_PAR_SECONDE = 14;

// [décalage x, y, rotation en degrés]
const POSES: Record<Expression, [number, number, number]> = {
  submerge: [0, 14, -9],
  declic: [0, -12, 0],
  emerveille: [0, -4, 0],
  concentre: [0, 8, 0],
  soulage: [0, -6, 6],
};

async function dessin(svg: string, l: number, h: number): Promise<CanvasTexture> {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const toile = document.createElement("canvas");
  toile.width = l;
  toile.height = h;
  toile.getContext("2d")!.drawImage(image, 0, 0, l, h);
  const texture = new CanvasTexture(toile);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

type Etat = {
  dt: number;
  temps: number;
  /** De -4 à 4 : seules les pupilles bougent. */
  regard: number;
  /** La part du désordre qui pèse, de 0 à 1. */
  niveau: number;
  /** De 0, rond, à 1, écrasé. */
  ecrase: number;
};

export async function creerAio() {
  const racine = new Group();
  const pivot = new Group();
  const corps = new Group();
  const tete = new Group();
  pivot.position.y = -RAYON;
  corps.position.y = RAYON;
  racine.add(pivot);
  pivot.add(corps);
  corps.add(tete);

  const paliers = new DataTexture(new Uint8Array([165, 215, 255, 255]), 4, 1, RedFormat);
  paliers.minFilter = paliers.magFilter = LinearFilter;
  paliers.needsUpdate = true;
  const peau = new MeshToonMaterial({ color: 0xd92a63, gradientMap: paliers });
  const crane = new Mesh(new SphereGeometry(RAYON, 64, 48), peau);
  tete.add(crane);

  // Le visage épouse l'avant de la tête ; ses UV sont la projection de face.
  const surface = (x: number, y: number) =>
    RAYON * Math.sqrt(Math.max(0, 1 - (x / RAYON) ** 2 - (y / RAYON) ** 2)) + 0.014;
  const rayonVisage = 73 * UNITE;
  const disque = new RingGeometry(0.0001, rayonVisage, 72, 28);
  const sommets = disque.getAttribute("position");
  const uv = disque.getAttribute("uv");
  for (let i = 0; i < sommets.count; i++) {
    const x = sommets.getX(i);
    const y = sommets.getY(i);
    sommets.setZ(i, surface(x, y));
    uv.setXY(i, 0.5 + x / (152 * UNITE), 0.5 + y / (152 * UNITE));
  }
  const matiereVisage = new MeshBasicMaterial({ transparent: true, toneMapped: false });
  tete.add(new Mesh(disque, matiereVisage));
  const levre = new Mesh(new TorusGeometry(rayonVisage, 0.042, 16, 96), peau);
  levre.position.z = surface(rayonVisage, 0);
  tete.add(levre);

  // Toutes les images du visage, prêtes avant la première image.
  const images: Record<string, string> = {
    clin: visage(YEUX.fermes(), BOUCHES.petite),
    clinConcentre: visage(YEUX.clinAttentif(), BOUCHES.sourire),
    declic: visage(YEUX.grands(), BOUCHES.ronde),
    soulage: visage(YEUX.arcs(), BOUCHES.grande),
  };
  for (let i = 0; i < TOURS; i++) {
    images[`submerge${i}`] = visage(YEUX.spirales((i / TOURS) * Math.PI * 2), BOUCHES.tremblante);
  }
  for (let r = -4; r <= 4; r++) {
    images[`concentre${r}`] = visage(YEUX.attentifs(r), BOUCHES.sourire);
    images[`emerveille${r}`] = visage(YEUX.emerveilles(r), BOUCHES.grande);
  }
  const textures = new Map(
    await Promise.all(
      Object.entries(images).map(async ([cle, svg]) => [cle, await dessin(svg, 384, 384)] as const),
    ),
  );

  const plan = new PlaneGeometry(1, 1);
  const symboles = await Promise.all(
    (Object.keys(SYMBOLES) as Expression[]).flatMap((expression) =>
      SYMBOLES[expression].map(async ({ svg, cadre: [x, y, l, h], geste }, rang) => {
        const texture = await dessin(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${l} ${h}" width="${l * 4}" height="${h * 4}">${svg}</svg>`,
          l * 4,
          h * 4,
        );
        const maille = new Mesh(
          plan,
          new MeshBasicMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }),
        );
        maille.renderOrder = 10;
        maille.visible = false;
        racine.add(maille);
        return { expression, rang, geste, maille, force: 0, x: (x + l / 2) * UNITE, y: -(y + h / 2) * UNITE, l: l * UNITE, h: h * UNITE };
      }),
    ),
  );

  const pose: [number, number, number] = [0, 0, 0];
  let voulue: Expression | null = null;
  let montree: Expression = "submerge";
  let clin = 0;
  let tour = 0;

  function animer(expression: Expression, { dt, temps, regard, niveau, ecrase }: Etat) {
    tour = (tour + dt * IMAGES_PAR_SECONDE) % TOURS;
    if (expression !== voulue) {
      if (voulue === null) montree = expression;
      else clin = 0.12;
      voulue = expression;
    }
    clin = Math.max(0, clin - dt);
    if (clin === 0) montree = expression;
    let cle: string = montree;
    if (montree === "submerge") cle += Math.floor(tour);
    if (montree === "concentre" || montree === "emerveille") cle += Math.round(clamp(regard, -4, 4));
    if (clin > 0) cle = "clin";
    else if (montree === "concentre" && temps % 4 > 3.86) cle = "clinConcentre";
    const texture = textures.get(cle)!;
    if (matiereVisage.map !== texture) {
      matiereVisage.map = texture;
      matiereVisage.needsUpdate = true;
    }

    // La posture rejoint sa cible sans la dépasser.
    for (const k of [0, 1, 2] as const) {
      pose[k] = damp(pose[k], POSES[expression][k], expression === "declic" ? 14 : 6, dt);
    }
    const dodeline =
      expression === "submerge"
        ? Math.sin(temps * 2.1) * (0.04 + 0.07 * niveau) * (1 - 0.7 * ecrase) + Math.sin(temps * 23) * 0.012 * ecrase
        : 0;
    pivot.position.set(pose[0] * UNITE, -RAYON - pose[1] * UNITE, 0);
    pivot.rotation.z = -MathUtils.degToRad(pose[2]) + dodeline;
    // L'écrasement part du bas de la tête, qui reste posé.
    const large = 1 + 0.2 * ecrase;
    const haut = 1 - 0.34 * ecrase;
    pivot.scale.set(large, haut, 1);

    for (const s of symboles) {
      const actif = s.expression === montree;
      s.force = clamp(s.force + (actif ? dt : -dt * 1.6) / 0.22, 0, 1);
      // En détresse, les symboles arrivent à mesure que le désordre pèse.
      const part = s.expression === "submerge" && s.rang > 2 ? smoothstep(niveau, 0.15 * s.rang, 0.15 * s.rang + 0.25) : 1;
      const o = smoothstep(s.force, 0, 1) * part;
      s.maille.visible = o > 0.01;
      s.maille.material.opacity = o;
      let { x, y } = s;
      let taille = 0.7 + 0.3 * o;
      let rotation = 0;
      if (s.geste === "coule") {
        const c = (temps * 0.55 + s.rang * 0.37) % 1;
        y += 0.1 - c * 0.24;
        s.maille.material.opacity = o * Math.min(1, Math.sin(c * Math.PI) * 2.5);
      } else if (s.geste === "tremble") {
        x += Math.sin(temps * 3.1) * 0.07;
        rotation = Math.sin(temps * 2.3) * 0.09;
      } else if (s.geste === "scintille") {
        taille *= 0.86 + 0.14 * Math.sin(temps * 3 + s.rang * 2.1);
      }
      // Les symboles suivent la tête qui s'affaisse ; le gribouillis s'écarte de la pile.
      x *= large;
      y = -RAYON + (y + RAYON) * haut;
      if (s.geste === "tremble") {
        x -= 1.75 * ecrase;
        y -= 0.75 * ecrase;
      }
      s.maille.position.set(x, y, 1.25);
      s.maille.rotation.z = rotation;
      s.maille.scale.set(s.l * taille, s.h * taille, 1);
    }
  }

  return {
    racine,
    corps,
    tete,
    crane,
    surface,
    animer,
    symbolesVisibles: () => symboles.filter((s) => s.maille.visible && s.maille.material.opacity > 0.15).map((s) => s.maille),
  };
}
