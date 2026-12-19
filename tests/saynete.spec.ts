// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Les saynètes et Aïo en chantier, dans la fiche d'une étape : elles se
// jouent, se mettent en pause, se rejouent, restent fixes quand on demande
// moins d'animations, et ne recouvrent ni texte ni bouton. La couture
// ajoutée : à la demande, la fiche donne les rectangles d'Aïo et de ses objets.
import { expect, test, type Page } from "@playwright/test";

type Rect = { x0: number; y0: number; x1: number; y1: number };

const ETAPES_AVEC_SAYNETE = [
  "Suivre ses candidatures",
  "Adapter son CV",
  "Trier les offres",
  "Ajouter une offre vue ailleurs",
  "Repérer les entreprises",
];
const ETAPES_EN_CHANTIER = [
  "Suivre les événements",
  "Être relié à son conseiller",
  "Faire relire son CV",
  "Demander de l’aide",
  "Une IA pour vous assister",
];

const fiche = (page: Page) => page.getByRole("dialog");
const ligne = (page: Page, nom: string) => page.getByRole("button", { name: new RegExp(`^${nom}`) });

async function ouvrir(page: Page, nom: string) {
  await ligne(page, nom).scrollIntoViewIfNeeded();
  await ligne(page, nom).click();
  await expect(fiche(page)).toBeVisible();
  // La saynète attend la fin du zoom de la fiche.
  await expect(fiche(page)).toHaveAttribute("data-ouverte", "");
}

async function pret(page: Page, forcer = false) {
  if (forcer) await page.addInitScript(() => (window.forcerScene = true));
  await page.goto("/");
  await expect(ligne(page, "Suivre ses candidatures")).toBeVisible({ timeout: 10_000 });
}

/** Les états des animations de la figure : « running », « paused » ou « finished ». */
const etats = (page: Page) =>
  fiche(page).evaluate((d) => d.querySelector("figure")!.getAnimations({ subtree: true }).map((a) => a.playState));

const finies = (page: Page) =>
  fiche(page).evaluate((d) =>
    Promise.all(
      // L'ouverture de la fiche, puis la saynète : tout ce qui a une fin.
      d
        .getAnimations({ subtree: true })
        .filter((a) => a.effect!.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ).then(() => true),
  );

/**
 * Avant le clic : note, à chaque image, l'état des animations de la figure
 * tant que la fiche n'est pas ouverte. Un contrôle après coup serait une course
 * avec la fin du zoom.
 */
const surveillerLeZoom = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { zoom: string[] };
    w.zoom = [];
    const tour = () => {
      const d = document.querySelector("dialog");
      if (d?.hasAttribute("data-ouverte")) return;
      const f = d?.open ? d.querySelector("figure") : null;
      if (f) for (const a of f.getAnimations({ subtree: true })) w.zoom.push(a.playState);
      requestAnimationFrame(tour);
    };
    tour();
  });

/** Les états relevés pendant le zoom : il doit y en avoir, et aucun ne court. */
async function rienNeCourtPendantLeZoom(page: Page) {
  await expect(fiche(page)).toHaveAttribute("data-ouverte", "");
  const zoom = await page.evaluate(() => (window as unknown as { zoom: string[] }).zoom);
  expect(zoom.length, "la figure a été observée pendant le zoom").toBeGreaterThan(0);
  expect(zoom).not.toContain("running");
}

/** Le texte se voit, et aucun cadre qui rogne (overflow) ne le coupe. */
async function lisible(page: Page, texte: string) {
  const cible = fiche(page).locator("figure").getByText(texte);
  await expect(cible).toBeVisible();
  const rogne = await cible.evaluate((e) => {
    const b = e.getBoundingClientRect();
    for (let a = e.parentElement; a; a = a.parentElement) {
      if (getComputedStyle(a).overflow === "visible") continue;
      const c = a.getBoundingClientRect();
      if (b.left < c.left - 1 || b.right > c.right + 1 || b.top < c.top - 1 || b.bottom > c.bottom + 1) return true;
    }
    return false;
  });
  expect(rogne, `« ${texte} » est rogné`).toBe(false);
}

test.describe("la saynète du suivi", () => {
  test.beforeEach(async ({ page }) => pret(page));

  test("ne bouge qu’une fois la fiche ouverte", async ({ page }) => {
    await surveillerLeZoom(page);
    await ligne(page, "Suivre ses candidatures").click();
    await expect(fiche(page)).toBeVisible();
    // Pendant le zoom, rien de la saynète ne court.
    await rienNeCourtPendantLeZoom(page);
    expect(await etats(page)).toContain("running");
  });

  test("se joue à l’ouverture, et se dit fictive", async ({ page }) => {
    await ouvrir(page, "Suivre ses candidatures");
    await expect(fiche(page)).toContainText("Exemple fictif");
    expect(await etats(page)).toContain("running");
    await finies(page);
    // L'état final se lit : les trois candidatures rangées dans un seul suivi.
    await expect(fiche(page).getByText("Mon suivi, 3 candidatures")).toBeVisible();
    await expect(fiche(page).getByText("Entretien le 7 décembre")).toBeVisible();
  });

  test("se met en pause, reprend, et se rejoue", async ({ page }) => {
    await ouvrir(page, "Suivre ses candidatures");
    await fiche(page).getByRole("button", { name: "Pause" }).click();
    await page.waitForTimeout(300);
    const gelees = await fiche(page).evaluate((d) =>
      d.querySelector("figure")!.getAnimations({ subtree: true }).map((a) => a.currentTime),
    );
    await page.waitForTimeout(400);
    expect(await etats(page)).not.toContain("running");
    expect(
      await fiche(page).evaluate((d) => d.querySelector("figure")!.getAnimations({ subtree: true }).map((a) => a.currentTime)),
    ).toEqual(gelees);

    await fiche(page).getByRole("button", { name: "Reprendre" }).click();
    await finies(page);
    expect(await etats(page)).not.toContain("running");

    await fiche(page).getByRole("button", { name: "Rejouer" }).click();
    expect(await etats(page)).toContain("running");
    await expect(fiche(page).getByRole("button", { name: "Pause" })).toBeVisible();
  });

  test("un clic sur la saynète en pause ne la relance pas", async ({ page }) => {
    await ouvrir(page, "Suivre ses candidatures");
    await fiche(page).getByRole("button", { name: "Pause" }).click();
    await fiche(page).getByText("Mon suivi, 3 candidatures").click();
    await expect(fiche(page).getByRole("button", { name: "Reprendre" })).toBeVisible();
    await expect(fiche(page).getByText("Mon suivi, 3 candidatures")).toBeVisible();
    expect(await etats(page)).not.toContain("running");
  });

  test("animations réduites : l’état final, fixe, sans commandes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ouvrir(page, "Suivre ses candidatures");
    expect(await etats(page)).toEqual([]);
    await expect(fiche(page).getByText("Mon suivi, 3 candidatures")).toBeVisible();
    await expect(fiche(page).getByText("Entretien le 7 décembre")).toBeVisible();
    await expect(fiche(page).getByRole("button", { name: "Pause" })).toBeHidden();
  });
});

test.describe("sans JavaScript, la saynète se lit à son état final", () => {
  test.use({ javaScriptEnabled: false });
  test("l’exemple du suivi est dans la page, fixe", async ({ page }) => {
    await page.goto("/");
    const exemple = page.getByText("Mon suivi, 3 candidatures");
    await expect(exemple).toBeAttached();
    expect(await exemple.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
  });
});

// Les quatre autres saynètes : l'état final qu'on doit pouvoir lire, et ce
// qu'elles ne doivent jamais montrer (un geste que les essais #706 n'ont pas vu).
const AUTRES = [
  { etape: "Adapter son CV", final: ["Version envoyée, gardée", "Le CV de départ n’a pas changé."], jamais: /offre|annonce/i },
  { etape: "Trier les offres", final: ["3 des 4 compétences demandées", "1 an d’expérience demandé"], jamais: /note\b|score|%/i },
  { etape: "Ajouter une offre vue ailleurs", final: ["Intégratrice web, Studio Aubépine", "Saisie à la main"], jamais: /description|texte|annonce/i },
  { etape: "Repérer les entreprises", final: ["Atelier Girouette", "Pixels du Belvédère"], jamais: /offre|recrute/i },
];

for (const { etape, final, jamais } of AUTRES) {
  test.describe(`la saynète « ${etape} »`, () => {
    test.beforeEach(async ({ page }) => pret(page));

    test("se joue après le zoom, se dit fictive, finit lisible", async ({ page }) => {
      await ligne(page, etape).scrollIntoViewIfNeeded();
      await surveillerLeZoom(page);
      await ligne(page, etape).click();
      await expect(fiche(page)).toBeVisible();
      await rienNeCourtPendantLeZoom(page);
      expect(await etats(page)).toContain("running");
      await expect(fiche(page)).toContainText("Exemple fictif");
      await finies(page);
      for (const texte of final) await lisible(page, texte);
      expect(await fiche(page).locator("figure").innerText()).not.toMatch(jamais);
    });

    test("se met en pause, reprend et se rejoue", async ({ page }) => {
      await ouvrir(page, etape);
      // La saynète joue encore quand on la met en pause : la pause a servi.
      expect(await etats(page)).toContain("running");
      await fiche(page).getByRole("button", { name: "Pause" }).click();
      const temps = () =>
        fiche(page).evaluate((d) => d.querySelector("figure")!.getAnimations({ subtree: true }).map((a) => a.currentTime));
      await page.waitForTimeout(300);
      const gelees = await temps();
      await page.waitForTimeout(400);
      expect(await etats(page)).not.toContain("running");
      expect(await temps()).toEqual(gelees);
      await fiche(page).getByText(final[0]).click();
      await expect(fiche(page).getByRole("button", { name: "Reprendre" })).toBeVisible();
      expect(await etats(page)).not.toContain("running");
      await fiche(page).getByRole("button", { name: "Reprendre" }).click();
      await finies(page);
      await expect(fiche(page).getByRole("button", { name: "Pause" })).toBeVisible();
      await fiche(page).getByRole("button", { name: "Rejouer" }).click();
      expect(await etats(page)).toContain("running");
    });

    test("animations réduites : fixe, sans commandes", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await ouvrir(page, etape);
      expect(await etats(page)).toEqual([]);
      for (const texte of final) await lisible(page, texte);
      await expect(fiche(page).getByRole("button", { name: "Pause" })).toBeHidden();
    });
  });
}

test.describe("sans JavaScript, les quatre autres saynètes se lisent à leur état final", () => {
  test.use({ javaScriptEnabled: false });
  test("dans la page, fixes", async ({ page }) => {
    await page.goto("/");
    for (const { etape, final } of AUTRES) {
      for (const texte of final) {
        const e = page.locator("li[data-etape]").filter({ hasText: etape }).locator("figure").getByText(texte);
        await expect(e).toBeAttached();
        expect(await e.evaluate((n) => n.getAnimations({ subtree: true }).length)).toBe(0);
      }
    }
  });
});

test.describe("Aïo en chantier", () => {
  test.beforeEach(async ({ page }) => pret(page));

  test("est animé sans fin, et se met en pause", async ({ page }) => {
    await ouvrir(page, "Demander de l’aide");
    await expect(fiche(page).getByRole("img", { name: /En construction/ })).toBeVisible();
    expect(await etats(page)).toContain("running");
    await fiche(page).getByRole("button", { name: "Pause" }).click();
    expect(await etats(page)).not.toContain("running");
    await expect(fiche(page).getByRole("button", { name: "Rejouer" })).toHaveCount(0);
  });

  test("reste fixe quand on demande moins d’animations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ouvrir(page, "Demander de l’aide");
    expect(await etats(page)).toEqual([]);
  });
});

// Les textes et les boutons de la fiche, hors de la figure.
const obstacles = (page: Page): Promise<{ nom: string; r: Rect }[]> =>
  fiche(page).evaluate((d) => {
    const figure = d.querySelector("figure")!;
    return [...d.querySelectorAll("h3, .situe, .recit p, .recit h4, li, button")]
      .filter((e) => !figure.contains(e) || e.closest("figcaption"))
      .map((e) => {
        const b = e.getBoundingClientRect();
        return { nom: (e.textContent ?? "").trim().slice(0, 40), r: { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom } };
      });
  });

const recouvrement = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)));

async function defauts(page: Page) {
  const { aio, objets } = await page.evaluate(() => window.saynetes!.releve());
  const textes = await obstacles(page);
  const liste: string[] = [];
  for (const forme of [...(aio ? [aio] : []), ...objets]) {
    for (const t of textes) {
      if (t.nom && recouvrement(forme, t.r) > 1) liste.push(`« ${t.nom} » recouvert`);
    }
  }
  return { liste, formes: objets.length + (aio ? 1 : 0), textes: textes.length };
}

for (const taille of [
  { width: 360, height: 640 },
  { width: 1366, height: 768 },
]) {
  test(`ni Aïo ni les saynètes ne recouvrent texte ou bouton à ${taille.width} px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(taille);
    await pret(page, true);
    await page.waitForFunction(() => !!window.saynetes);
    for (const nom of [...ETAPES_AVEC_SAYNETE, ...ETAPES_EN_CHANTIER]) {
      await ouvrir(page, nom);
      await finies(page);
      const d = await defauts(page);
      expect(d.formes, `${nom} montre une saynète ou Aïo`).toBeGreaterThan(0);
      expect(d.textes).toBeGreaterThan(0);
      expect(d.liste, nom).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(fiche(page)).toBeHidden();
    }
  });
}

test("le contrôle voit une collision provoquée sur la saynète et sur Aïo", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await pret(page, true);
  await page.waitForFunction(() => !!window.saynetes);
  for (const nom of ["Suivre ses candidatures", "Demander de l’aide"]) {
    await ouvrir(page, nom);
    await finies(page);
    expect((await defauts(page)).liste).toEqual([]);
    await page.evaluate(() => window.saynetes!.temoin("texte"));
    expect((await defauts(page)).liste.length, nom).toBeGreaterThan(0);
    await page.evaluate(() => window.saynetes!.temoin(null));
    await page.keyboard.press("Escape");
    await expect(fiche(page)).toBeHidden();
  }
});
