// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Une carte : un bloc presque plat une fois levé, son socle foncé et une ou
// plusieurs couches de dessin.
import {
  CanvasTexture, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, Shape, SRGBColorSpace, Vector3, type Object3D,
} from "three";
import { plume, type Dessin } from "./outils.js";

const PIXELS = 240; // par unité de scène
const EPAISSEUR = 0.16;
const SOCLE = 0.085;
const PLAT = 0.03;

function rectArrondi(l: number, h: number, r: number) {
  const s = new Shape();
  const x = -l / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + l - r, y);
  s.quadraticCurveTo(x + l, y, x + l, y + r);
  s.lineTo(x + l, y + h - r);
  s.quadraticCurveTo(x + l, y + h, x + l - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function creerCarte(parent: Object3D, l: number, h: number, dessins: Dessin[], police: string, anisotropie: number) {
  const forme = new ExtrudeGeometry(rectArrondi(l, h, 0.12), { depth: EPAISSEUR, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 6 });
  forme.translate(0, 0, -EPAISSEUR);
  const dessus = new MeshStandardMaterial({ color: 0xffffff, emissive: 0x9a9da3, emissiveIntensity: 0.12, roughness: 0.55, transparent: true });
  const tranche = new MeshStandardMaterial({ color: 0xbdb3b6, roughness: 0.7, transparent: true });
  const noeud = new Group();
  const bloc = new Mesh(forme, [dessus, tranche]);
  const socle = new Mesh(forme, new MeshBasicMaterial({ color: 0x9d9298, toneMapped: false, transparent: true }));
  noeud.add(bloc, socle);
  const face = new PlaneGeometry(l, h);
  const couches = dessins.map((dessin, i) => {
    const toile = document.createElement("canvas");
    toile.width = Math.round(l * PIXELS);
    toile.height = Math.round(h * PIXELS);
    const g = toile.getContext("2d")!;
    g.beginPath();
    g.roundRect(0, 0, toile.width, toile.height, 0.12 * PIXELS);
    g.clip();
    dessin(plume(g, police), toile.width, toile.height);
    const texture = new CanvasTexture(toile);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = anisotropie;
    const plaque = new Mesh(face, new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }));
    plaque.position.z = 0.022 + i * 0.001;
    noeud.add(plaque);
    return plaque.material;
  });
  parent.add(noeud);

  return {
    noeud,
    bloc,
    couches,
    regler(opacite: number, dressee: number) {
      noeud.visible = opacite > 0.01;
      dessus.opacity = tranche.opacity = socle.material.opacity = opacite;
      // Debout, le bloc devient presque plat : la perspective ne montre pas de tranche.
      bloc.scale.z = socle.scale.z = MathUtils.lerp(1, PLAT, dressee);
      socle.visible = dressee > 0.01;
      socle.position.set(0, -SOCLE * dressee, -0.012);
    },
    /** Les coins de la carte, dans le repère de la scène. */
    coins() {
      return [-l / 2, l / 2].flatMap((x) =>
        [-h / 2, h / 2].flatMap((y) =>
          [0, -EPAISSEUR].map((z) => new Vector3(x, y, z * bloc.scale.z).applyMatrix4(noeud.matrixWorld)),
        ),
      );
    },
  };
}
export type Carte = Omit<ReturnType<typeof creerCarte>, "bloc"> & { bloc: Mesh };
