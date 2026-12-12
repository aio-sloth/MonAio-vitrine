// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le parcours de la Démo, tel que le visiteur le reçoit : les cinq gestes,
// le tri et ses offres semblables, l'offre en tête sur téléphone.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ETAPES = [
  "Trier les offres et voir pourquoi",
  "Ajouter une offre vue ailleurs",
  "Repérer les entreprises où candidater",
  "Adapter son CV et garder la version envoyée",
  "Suivre ses candidatures au même endroit",
];
const etape = (page: Page, nom: string) =>
  page.getByRole("navigation", { name: "Étapes de la démo" }).getByRole("button", { name: new RegExp(`${nom}$`) });
const candidatures = (page: Page) => page.getByRole("list", { name: "Mes candidatures" });

const SEMBLABLES = "2 offres semblables sur cette carte";

const titres = (page: Page) =>
  page.getByRole("list", { name: "Offres triées" }).getByRole("heading", { level: 3 });
const offres = (page: Page) =>
  page.getByRole("list", { name: "Offres triées" }).getByRole("listitem").filter({
    has: page.getByRole("heading", { level: 3 }),
  });
const salaire = (page: Page) => page.getByRole("slider", { name: /Salaire minimum/ });
const experience = (page: Page) => page.getByRole("slider", { name: /Votre expérience/ });
const competence = (page: Page, nom: string) => page.getByRole("checkbox", { name: nom, exact: true });

async function auClavier(page: Page) {
  // Les compétences changent l'ordre et le compte des compétences.
  await competence(page, "TypeScript").press("Space");
  await competence(page, "React").press("Space");
  await expect(titres(page).first()).toHaveText("Développeur full stack");
  await expect(offres(page).first()).toContainText("3 compétences de votre profil sur 3 demandées");
  await competence(page, "TypeScript").press("Space");
  await competence(page, "React").press("Space");
  await expect(titres(page).first()).toHaveText("Développeur back-end Python");
  await expect(offres(page).first()).toContainText("Rennes");

  // Le salaire : à 39 000 €, l'offre de Rennes passe sous le minimum.
  for (let i = 0; i < 3; i++) await salaire(page).press("ArrowRight");
  await expect(offres(page).first()).toContainText("Nantes");
  await expect(offres(page).filter({ hasText: "Rennes · CDI" }).first()).toContainText(
    "Salaire sous votre minimum",
  );
  for (let i = 0; i < 3; i++) await salaire(page).press("ArrowLeft");

  // L'expérience : à un an, les offres qui en demandent deux descendent.
  await experience(page).press("ArrowLeft");
  await expect(titres(page).first()).toHaveText("Développeur Python junior");
}

for (const mouvement of ["no-preference", "reduce"] as const) {
  test(`au clavier, un réglage change l’ordre et les raisons (mouvement : ${mouvement})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: mouvement });
    await page.goto("/demo/");
    await auClavier(page);
    await expect(page.getByRole("status")).toHaveText("En tête : Développeur Python junior, Angers.");
  });
}

test("les deux offres semblables se regroupent une fois, et le bouton rejoue", async ({ page }) => {
  // Assez bas pour que la liste commence hors du haut de l'écran.
  await page.setViewportSize({ width: 1280, height: 420 });
  await page.goto("/demo/");
  // Loin de la liste, rien ne bouge.
  await expect(competence(page, "Python")).toBeVisible();
  await expect(titres(page)).toHaveCount(7);
  await titres(page).first().evaluate((titre) => titre.scrollIntoView({ block: "start" }));
  // Arrivé dessus, les deux offres se séparent puis se réunissent.
  await expect(titres(page)).toHaveCount(8);
  await expect(titres(page)).toHaveCount(7);
  await expect(offres(page).first()).toContainText(SEMBLABLES);
  await expect(offres(page).first()).toContainText("« Développeur back-end Python (H/F) »");

  await page.getByRole("button", { name: "Revoir le regroupement" }).click();
  await expect(titres(page)).toHaveCount(8);
  await expect(titres(page)).toHaveCount(7);
});

test("animations réduites : le regroupement est fait d’emblée, sans bouton", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/");
  await expect(competence(page, "Python")).toBeVisible();
  await expect(titres(page)).toHaveCount(7);
  await expect(offres(page).first()).toContainText(SEMBLABLES);
  await expect(page.getByRole("button", { name: "Revoir le regroupement" })).toBeHidden();
});

test.describe("sans JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("aucun réglage inerte : le profil se lit, les semblables sont réunies", async ({ page }) => {
    await page.goto("/demo/");
    await expect(page.getByText(/Compétences\s*: Python, PostgreSQL/)).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("slider")).toHaveCount(0);
    await expect(titres(page)).toHaveCount(7);
    await expect(offres(page).first()).toContainText(SEMBLABLES);
    await expect(page.getByRole("button", { name: "Revoir le regroupement" })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 2 })).toContainText(ETAPES);
  });
});

test("sur téléphone, l’offre en tête reste visible pendant les réglages sans les cacher", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/demo/");
  const bandeau = page.getByText(/^En tête\s*:/).first();
  for (const reglage of [competence(page, "Python"), salaire(page), experience(page)]) {
    await reglage.focus();
    await expect(reglage).toBeInViewport({ ratio: 1 });
    await expect(bandeau).toBeInViewport({ ratio: 1 });
    const [r, b] = await Promise.all([reglage.boundingBox(), bandeau.boundingBox()]);
    expect(r!.y + r!.height, "le bandeau ne recouvre pas le réglage").toBeLessThanOrEqual(b!.y);
  }
  await experience(page).press("ArrowLeft");
  await expect(bandeau).toHaveText("En tête : Développeur Python junior, Angers.");
});

test("sur ordinateur, pas de bandeau", async ({ page }) => {
  await page.goto("/demo/");
  await expect(page.getByText(/^En tête\s*:/).first()).toBeHidden();
});

test("le bloc « prévue » renvoie au contact, sans date ni essai disponible", async ({ page }) => {
  await page.goto("/demo/");
  const bloc = page.getByRole("region", { name: "Essayer sur une instance" });
  await expect(bloc).toContainText("Instance d’essai sur demande : prévue.");
  await expect(bloc.getByRole("link", { name: "contact@monaio.fr" })).toHaveAttribute(
    "href",
    /^mailto:contact@monaio\.fr/,
  );
  await expect(bloc).not.toContainText(/bientôt|disponible|\b20\d\d\b/i);
});

test.describe("le parcours guidé", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/demo/");
  });

  test("ce qu’on fait à chaque étape se retrouve dans le suivi", async ({ page }) => {
    // Une étape à la fois.
    await expect(page.getByRole("heading", { level: 2, name: ETAPES[0] })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: ETAPES[1] })).toBeHidden();

    await page.getByRole("button", { name: "Étape suivante : Offre vue ailleurs" }).click();
    await expect(page.getByRole("heading", { level: 2, name: ETAPES[1] })).toBeFocused();
    await page.getByLabel("Titre de l’offre").fill("Intégratrice web junior");
    await page.getByRole("button", { name: "Repérer cette offre" }).click();
    await page.getByRole("button", { name: "J’ai candidaté : Intégratrice web junior" }).click();
    await expect(page.getByRole("status").filter({ hasText: "dans le suivi" })).toBeVisible();

    await etape(page, "Entreprises").click();
    await page.getByRole("button", { name: "Préparer une candidature chez Studio Marmotte" }).click();
    await expect(page.getByLabel("Objet")).toHaveValue(/Candidature spontanée/);
    await page.getByRole("button", { name: "Adapter mon CV pour elle" }).click();

    await page.getByLabel("Titre affiché sous votre nom").fill("Développeuse front-end");
    await page.getByRole("checkbox", { name: "Vente en boulangerie" }).press("Space");
    const apercu = page.getByRole("group", { name: "Aperçu du CV adapté" });
    await expect(apercu).not.toContainText("boulangerie");
    await page.getByRole("button", { name: "J’ai candidaté", exact: true }).click();
    // La version envoyée est gardée, le CV de départ n'a pas bougé.
    await expect(page.getByRole("group", { name: "Version envoyée" })).toContainText("Développeuse front-end");
    await expect(page.getByRole("group", { name: "Mon CV", exact: true })).toContainText("boulangerie");

    await etape(page, "Suivi").click();
    const liste = candidatures(page);
    for (const nom of ["Studio Aubépine", "Studio Marmotte", "Fonderie des Alizés"]) {
      await expect(liste.getByRole("heading", { level: 3, name: nom })).toBeVisible();
    }
    await expect(liste).toContainText("À relancer");
  });

  test("dans le suivi : un état, une note et un entretien", async ({ page }) => {
    await etape(page, "Suivi").click();
    const liste = candidatures(page);
    await liste.getByLabel("État de la candidature chez Fonderie des Alizés").selectOption("En entretien");
    await expect(liste).not.toContainText("À relancer");
    await liste.getByText("Notes, entretien, historique").click();
    await liste.getByLabel("Ajouter une note").fill("Préparer deux exemples.");
    await liste.getByRole("button", { name: "Ajouter la note" }).click();
    await liste.getByLabel("Entretien le").fill("2026-12-07");
    await liste.getByLabel("À", { exact: true }).fill("14:00");
    await liste.getByRole("button", { name: "Enregistrer l’entretien" }).click();
    await expect(liste).toContainText("Préparer deux exemples.");
    await expect(liste).toContainText("Entretien le 7 décembre à 14 h 00");
  });

  test("on peut sauter à une étape : le CV propose de préparer la candidature", async ({ page }) => {
    await etape(page, "CV").click();
    await page.getByRole("button", { name: "Préparer une candidature chez Atelier Girouette" }).click();
    await expect(page.getByLabel("Titre affiché sous votre nom")).toBeVisible();
  });

  for (const largeur of [1366, 360]) {
    test(`chaque étape, à ${largeur} px : ni débordement ni violation axe`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 740 });
      for (const nom of ["Offres", "Offre vue ailleurs", "Entreprises", "CV", "Suivi"]) {
        await etape(page, nom).click();
        if (nom === "Entreprises") {
          await page.getByRole("button", { name: /chez Studio Marmotte/ }).click();
        }
        if (nom === "Suivi") await page.getByText("Notes, entretien, historique").first().click();
        const depassement = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(depassement, nom).toBeLessThanOrEqual(0);
        expect((await new AxeBuilder({ page }).analyze()).violations, nom).toEqual([]);
      }
    });
  }

  test("rien n’est envoyé pendant le parcours", async ({ page, context, baseURL }) => {
    await page.waitForLoadState("networkidle");
    const requetes: string[] = [];
    context.on("request", (r) => requetes.push(r.url()));
    await etape(page, "Offre vue ailleurs").click();
    await page.getByRole("button", { name: "Repérer cette offre" }).click();
    expect(requetes).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(page.url()).toBe(`${baseURL}/demo/`);
  });
});
