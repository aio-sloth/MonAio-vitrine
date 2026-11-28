// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Le site construit, tel qu'un visiteur le reçoit : titres, libellés,
// liens, requêtes et ce qui est visible. Jamais une classe, la structure
// du DOM ni un snapshot.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const TITRE =
  "Offres, candidatures, CV, entreprises : toute votre recherche d’emploi au même endroit.";
const PAGES = [
  { chemin: "/", titre: TITRE },
  { chemin: "/mentions-legales/", titre: "Mentions légales" },
];
// 150 Ko transférés par page, police comprise.
const BUDGET_PAGE = 150_000;

// Le point le plus clair du fond Halo, le moins favorable au texte.
const HALO = "#3a1730";

const policeChargee = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => true));

const premierEcran = (page: Page) => [
  page.getByRole("heading", { level: 1, name: TITRE }),
  page.getByText(
    "Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. Les données du candidat ne sont pas vendues.",
  ),
  page.getByText("En développement. Logiciel libre indépendant."),
  page.getByText("Le code n’est pas encore public."),
  page.getByRole("link", { name: "Parler de vos besoins" }),
  page.getByText("contact@monaio.fr", { exact: true }),
];

for (const taille of [
  { width: 1366, height: 768 },
  { width: 360, height: 640 },
]) {
  test(`le premier écran se voit sans défiler à ${taille.width} px`, async ({ page }) => {
    await page.setViewportSize(taille);
    await page.goto("/");
    for (const element of premierEcran(page)) {
      await expect(element).toBeInViewport({ ratio: 1 });
    }
  });
}

test("le titre garde ses deux-points sur la ligne du mot qui précède", async ({ page }) => {
  await page.goto("/");
  const titre = await page.getByRole("heading", { level: 1 }).innerText();
  expect(titre).toContain("entreprises :");
});

test("« Parler de vos besoins » prépare un message vers l’adresse affichée", async ({ page }) => {
  await page.goto("/");
  const lien = page.getByRole("link", { name: "Parler de vos besoins" });
  const adresse = new URL((await lien.getAttribute("href")) ?? "");
  expect(adresse.protocol).toBe("mailto:");
  expect(adresse.pathname).toBe("contact@monaio.fr");
  expect(adresse.searchParams.get("subject")).toBe("Parler de nos besoins");
  expect(adresse.searchParams.get("body")).toContain("Bonjour,");
  // Un `+` resterait tel quel dans le message : les espaces sont en %20.
  expect(adresse.search).not.toContain("+");
});

test("les mentions légales disent qui édite et qui héberge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Mentions légales" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Éditeur" })).toBeVisible();
  await expect(page.getByText("à titre non professionnel")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Hébergeur" })).toBeVisible();
  await expect(page.getByText("GitHub, Inc.")).toBeVisible();
  await expect(page.getByText("88 Colin P. Kelly Jr. St.")).toBeVisible();
  await expect(page.getByRole("link", { name: "contact@monaio.fr" })).toBeVisible();
});

for (const { chemin, titre } of PAGES) {
  test.describe(chemin, () => {
    test("rend son titre, la navigation et le lien vers les mentions légales", async ({ page }) => {
      await page.goto(chemin);
      await expect(page.getByRole("heading", { level: 1, name: titre })).toBeVisible();
      const navigation = page.getByRole("navigation", { name: "Principale" });
      await expect(navigation.getByRole("link", { name: "Accueil" })).toBeVisible();
      await expect(navigation.getByRole("link", { name: "GitHub" })).toHaveAttribute(
        "href",
        "https://github.com/aio-sloth",
      );
      await expect(page.getByRole("link", { name: "Mentions légales" })).toBeVisible();
    });

    test("n’appelle aucun tiers et ne dépose aucun cookie", async ({ page, context, baseURL }) => {
      const requetes: string[] = [];
      context.on("request", (requete) => requetes.push(requete.url()));
      await page.goto(chemin, { waitUntil: "networkidle" });
      const hote = new URL(baseURL!).host;
      expect(requetes.length).toBeGreaterThan(0);
      expect(requetes.filter((url) => new URL(url).host !== hote)).toEqual([]);
      expect(await context.cookies()).toEqual([]);
    });

    test(`pèse au plus ${BUDGET_PAGE / 1000} Ko transférés, police comprise`, async ({ page }) => {
      const reponses: Promise<{ url: string; octets: number }>[] = [];
      page.on("requestfinished", (requete) => {
        reponses.push(
          requete.sizes().then((t) => ({
            url: requete.url(),
            octets: t.responseBodySize + t.responseHeadersSize,
          })),
        );
      });
      await page.goto(chemin, { waitUntil: "networkidle" });
      await policeChargee(page);
      const recu = await Promise.all(reponses);
      expect(recu.some((r) => r.url.endsWith(".woff2")), "la police est comptée").toBe(true);
      const total = recu.reduce((somme, r) => somme + r.octets, 0);
      test.info().annotations.push({ type: "poids", description: `${total} octets` });
      console.log(`${chemin} : ${total} octets transférés`);
      expect(total).toBeLessThanOrEqual(BUDGET_PAGE);
    });

    test("ne défile pas à l’horizontale à 360 px", async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(chemin);
      await policeChargee(page);
      const depassement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(depassement).toBeLessThanOrEqual(0);
    });

    for (const largeur of [1366, 360]) {
      test(`ne viole aucune règle axe à ${largeur} px`, async ({ page }) => {
        await page.setViewportSize({ width: largeur, height: 740 });
        await page.goto(chemin);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations).toEqual([]);
      });
    }

    // Sur un dégradé, axe ne juge pas le contraste : il le range dans
    // `incomplete`. On le mesure sur les deux fonds unis qui bornent le halo.
    for (const [nom, fond] of [
      ["l’encre", "#0f1319"],
      ["le cœur du halo", HALO],
    ]) {
      test(`garde ses textes lisibles sur ${nom}`, async ({ page }) => {
        await page.goto(chemin);
        await page.addStyleTag({
          content: `* { background-image: none !important } html { background-color: ${fond} !important }`,
        });
        const { violations, incomplete, passes } = await new AxeBuilder({ page })
          .withRules(["color-contrast"])
          .analyze();
        expect(violations).toEqual([]);
        expect(incomplete).toEqual([]);
        expect(passes.length).toBeGreaterThan(0);
      });
    }
  });
}

test("aucun fichier servi ne porte d’en-tête de licence nominatif", async ({ page }) => {
  // L’éditeur reste anonyme : les en-têtes SPDX restent dans le dépôt.
  const textes: Promise<string>[] = [];
  page.on("response", (reponse) => {
    if (!/\.(woff2|txt)$/.test(reponse.url())) textes.push(reponse.text());
  });
  for (const { chemin } of PAGES) {
    await page.goto(chemin, { waitUntil: "networkidle" });
  }
  const servis = await Promise.all(textes);
  const icone = await (await page.request.get("/favicon.svg")).text();
  expect(servis.length).toBeGreaterThanOrEqual(PAGES.length);
  for (const texte of [...servis, icone]) {
    expect(texte).not.toContain("SPDX-FileCopyrightText");
  }
});

test.describe("sans JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("l’Accueil et son contact se lisent", async ({ page }) => {
    await page.goto("/");
    for (const element of premierEcran(page)) {
      await expect(element).toBeVisible();
    }
  });

  test("les mentions légales se lisent", async ({ page }) => {
    await page.goto("/mentions-legales/");
    await expect(page.getByRole("heading", { level: 1, name: "Mentions légales" })).toBeVisible();
    await expect(page.getByText("GitHub, Inc.")).toBeVisible();
  });
});

test("aucun lien interne ni fichier n’est cassé", async ({ page, baseURL }) => {
  const origine = new URL(baseURL!).origin;
  const casses: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) casses.push(`${r.status()} ${r.url()}`);
  });
  const aVoir = [`${origine}/`];
  const ancres: URL[] = [];
  const vues = new Set<string>();
  while (aVoir.length) {
    const url = aVoir.pop()!;
    if (vues.has(url)) continue;
    vues.add(url);
    const reponse = await page.goto(url, { waitUntil: "networkidle" });
    if (!reponse?.ok()) casses.push(`page ${url}`);
    // Aucun navigateur sans affichage ne demande l'icône : on la demande.
    const icone = await page.evaluate(
      () => document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href,
    );
    const html = reponse?.headers()["content-type"]?.startsWith("text/html");
    if (html && (!icone || !(await page.request.get(icone)).ok())) casses.push(`icône de ${url}`);
    for (const lien of await page.getByRole("link").all()) {
      const cible = new URL((await lien.getAttribute("href")) ?? "", page.url());
      if (cible.origin !== origine) continue;
      if (cible.hash) ancres.push(new URL(cible));
      cible.hash = "";
      aVoir.push(cible.href);
    }
  }
  for (const ancre of ancres) {
    await page.goto(ancre.href);
    const id = decodeURIComponent(ancre.hash.slice(1));
    if (!(await page.locator(`[id="${id}"]`).count())) casses.push(`ancre ${ancre.href}`);
  }
  expect(casses).toEqual([]);
  expect(vues.size).toBeGreaterThanOrEqual(PAGES.length);
});
