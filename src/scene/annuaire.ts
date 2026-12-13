// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// L'annuaire : un livre ouvert, avec l'épaisseur de ses pages et ses onglets
// de lettres. Il se manie comme une carte, mais reste en volume debout.
import {
  BoxGeometry, CanvasTexture, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, Shape, SRGBColorSpace, Vector3, type Material, type Object3D,
} from "three";
import type { Carte } from "./cartes.js";
import { plume, type Dessin } from "./outils.js";

const PIXELS = 240;
const COUVERTURE = 0.08;
const BOMBE = 0.3;
/** De la couverture, au fond, au haut des pages. */
const FOND = -0.42;
const EPAIS = 0.3;

export function creerAnnuaire(parent: Object3D, l: number, h: number, pages: [Dessin, Dessin], police: string, anisotropie: number): Carte {
  const noeud = new Group();
  const livre = new Group();
  noeud.add(livre);
  const matieres: Material[] = [];
  const mate = (color: number) => {
    const m = new MeshStandardMaterial({ color, roughness: 0.7, transparent: true });
    matieres.push(m);
    return m;
  };
  const texture = (largeur: number, hauteur: number, dessin: Dessin) => {
    const toile = document.createElement("canvas");
    toile.width = Math.round(largeur * PIXELS);
    toile.height = Math.round(hauteur * PIXELS);
    dessin(plume(toile.getContext("2d")!, police), toile.width, toile.height);
    const t = new CanvasTexture(toile);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = anisotropie;
    return t;
  };
  const imprimee = (map: CanvasTexture) => {
    const m = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
    matieres.push(m);
    return m;
  };

  const largeur = l / 2 - 0.1;
  const hauteur = h - 0.2;
  // Le profil d'une page : elle sort de la reliure, se bombe, puis redescend.
  const relief = (t: number) => FOND + EPAIS + BOMBE * (1 - Math.exp(-t * 9)) * (1 - 0.45 * t);
  const tranche = mate(0xd8d2c4);
  const couverture = mate(0x1f6b45);
  const trait = mate(0x8f8878);

  const couches = pages.map((dessin, rang) => {
    const cote = rang ? 1 : -1;
    const plat = new Mesh(new BoxGeometry(l / 2, h, COUVERTURE), couverture);
    plat.position.set((cote * l) / 4, 0, FOND - COUVERTURE / 2);

    // La pile de pages : le profil, tiré sur la hauteur du livre.
    const profil = new Shape();
    profil.moveTo(0, FOND);
    profil.lineTo(cote * largeur, FOND);
    for (let i = 24; i >= 0; i--) profil.lineTo((cote * largeur * i) / 24, relief(i / 24) - 0.006);
    const pile = new ExtrudeGeometry(profil, { depth: hauteur, bevelEnabled: false });
    // Le profil est dessiné dans (x, z) : l'extrusion devient la hauteur.
    pile.rotateX(Math.PI / 2);
    pile.translate(0, hauteur / 2, 0);

    const dessus = new PlaneGeometry(largeur, hauteur, 24, 1);
    dessus.translate((cote * largeur) / 2, 0, 0);
    const sommets = dessus.getAttribute("position");
    for (let i = 0; i < sommets.count; i++) sommets.setZ(i, relief(Math.abs(sommets.getX(i)) / largeur));
    const encre = imprimee(
      texture(largeur, hauteur, (p, lp, hp) => {
        dessin(p, lp, hp);
        // L'ombre de la reliure.
        const bord = rang ? 0 : lp;
        const ombre = p.g.createLinearGradient(bord, 0, bord + cote * 90, 0);
        ombre.addColorStop(0, "rgba(0,0,0,0.32)");
        ombre.addColorStop(1, "rgba(0,0,0,0)");
        p.g.fillStyle = ombre;
        p.g.fillRect(0, 0, lp, hp);
      }),
    );
    livre.add(plat, new Mesh(pile, tranche), new Mesh(dessus, encre));
    // Les feuilles, sur la tranche du bas.
    for (let k = 1; k <= 4; k++) {
      const feuille = new Mesh(new BoxGeometry(largeur, 0.012, 0.016), trait);
      feuille.position.set((cote * largeur) / 2, -hauteur / 2, FOND + (EPAIS * k) / 5);
      livre.add(feuille);
    }
    return encre;
  });

  // Les onglets de lettres, sur la tranche de droite.
  const bouton = new BoxGeometry(0.2, 0.32, 0.07);
  const face = new PlaneGeometry(0.2, 0.32);
  [["A", 0xf2c14e], ["G", 0x7fb4e0], ["M", 0x9fd0a8], ["P", 0xc9b6e4], ["S", 0xf0a987]].forEach(([lettre, couleur], i) => {
    const y = hauteur / 2 - 0.22 - i * 0.37;
    const onglet = new Mesh(bouton, mate(couleur as number));
    onglet.position.set(l / 2 - 0.02, y, FOND + 0.04);
    const nom = new Mesh(face, imprimee(texture(0.2, 0.32, ({ ecrire }) => ecrire(lettre as string, 10, 52, 40, 800))));
    nom.position.set(l / 2 - 0.02, y, FOND + 0.08);
    livre.add(onglet, nom);
  });

  // Ce que vise le contrôle des recouvrements : la boîte du livre, sans la dessiner.
  const bloc = new Mesh(new BoxGeometry(l, h, EPAIS + BOMBE + COUVERTURE), new MeshBasicMaterial({ visible: false }));
  bloc.position.z = FOND + (EPAIS + BOMBE) / 2;
  livre.add(bloc);
  parent.add(noeud);

  return {
    noeud,
    bloc,
    couches,
    regler(opacite: number, dressee: number) {
      noeud.visible = opacite > 0.01;
      for (const m of matieres) m.opacity = opacite;
      // Debout, il se penche en arrière : on voit l'épaisseur des pages.
      livre.rotation.set(-0.55 * dressee, -0.1 * dressee, 0);
      livre.scale.setScalar(1 - 0.11 * dressee);
      livre.position.y = 0.09 * dressee;
    },
    coins() {
      return [-l / 2, l / 2 + 0.08].flatMap((x) =>
        [-h / 2, h / 2].flatMap((y) => [FOND - COUVERTURE, relief(0.3)].map((z) => new Vector3(x, y, z).applyMatrix4(livre.matrixWorld))),
      );
    },
  };
}
