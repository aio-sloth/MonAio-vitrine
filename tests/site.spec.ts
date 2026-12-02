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
  { chemin: "/decouvrir/", titre: "Découvrir l’outil" },
  { chemin: "/demo/", titre: "Démo" },
  { chemin: "/mentions-legales/", titre: "Mentions légales" },
];
const ONGLETS = [
  { nom: "Accueil", chemin: "/", titre: TITRE },
  { nom: "Découvrir l’outil", chemin: "/decouvrir/", titre: "Découvrir l’outil" },
  { nom: "Démo", chemin: "/demo/", titre: "Démo" },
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
  page.getByRole("link", { name: "Parler de vos besoins" }).first(),
  page.getByText("contact@monaio.fr", { exact: true }).first(),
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
  const liens = await page.getByRole("link", { name: "Parler de vos besoins" }).all();
  // Au premier écran, à la section des structures et au contact.
  expect(liens).toHaveLength(3);
  const cibles = await Promise.all(liens.map((lien) => lien.getAttribute("href")));
  expect(new Set(cibles).size).toBe(1);
  const adresse = new URL(cibles[0] ?? "");
  expect(adresse.protocol).toBe("mailto:");
  expect(adresse.pathname).toBe("contact@monaio.fr");
  expect(adresse.searchParams.get("subject")).toBe("Parler de nos besoins");
  expect(adresse.searchParams.get("body")).toContain("Bonjour,");
  // Un `+` resterait tel quel dans le message : les espaces sont en %20.
  expect(adresse.search).not.toContain("+");
});

test.describe("les trois onglets", () => {
  for (const courant of ONGLETS) {
    test(`marquent « ${courant.nom} » comme onglet courant`, async ({ page }) => {
      await page.goto(courant.chemin);
      const navigation = page.getByRole("navigation", { name: "Principale" });
      for (const onglet of ONGLETS) {
        const lien = navigation.getByRole("link", { name: onglet.nom, exact: true });
        if (onglet === courant) await expect(lien).toHaveAttribute("aria-current", "page");
        else await expect(lien).not.toHaveAttribute("aria-current", "page");
      }
    });
  }

  test("mènent chacun à leur page, sans JavaScript", async ({ browser, baseURL }) => {
    const contexte = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await contexte.newPage();
    await page.goto("/");
    for (const onglet of ONGLETS.slice(1).concat(ONGLETS[0]!)) {
      await page
        .getByRole("navigation", { name: "Principale" })
        .getByRole("link", { name: onglet.nom, exact: true })
        .click();
      await expect(page.getByRole("heading", { level: 1, name: onglet.titre })).toBeVisible();
    }
    await contexte.close();
  });

  test("s’atteignent au clavier, le focus se voit", async ({ page }) => {
    await page.goto("/demo/");
    const navigation = page.getByRole("navigation", { name: "Principale" });
    for (const onglet of ONGLETS) {
      const lien = navigation.getByRole("link", { name: onglet.nom, exact: true });
      await lien.focus();
      await expect(lien).toBeFocused();
      const contour = await lien.evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(contour).not.toBe("none");
    }
  });

  test("tiennent dans la largeur à 360 px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/decouvrir/");
    await policeChargee(page);
    const liens = await page.getByRole("navigation", { name: "Principale" }).getByRole("link").all();
    const boites = await Promise.all(liens.map((l) => l.boundingBox()));
    for (const b of boites) {
      expect(b!.x).toBeGreaterThanOrEqual(0);
      expect(b!.x + b!.width).toBeLessThanOrEqual(360);
    }
  });

  test("« Découvrir l’outil » et « Démo » disent leur état", async ({ page }) => {
    for (const chemin of ["/decouvrir/", "/demo/"]) {
      await page.goto(chemin);
      await expect(page.getByRole("main")).toContainText(chemin === "/demo/" ? "prévue." : "Prévue.");
    }
  });

  test("ne proposent plus « Nous écrire » en haut", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner").getByText("Nous écrire")).toHaveCount(0);
  });
});

for (const { chemin } of PAGES) {
  test(`${chemin} se termine par le contact, adresse affichée à côté`, async ({ page }) => {
    await page.goto(chemin);
    const contact = page.getByRole("region", { name: "Contact", exact: true });
    const lien = contact.getByRole("link", { name: "Parler de vos besoins" });
    expect(await lien.getAttribute("href")).toMatch(/^mailto:contact@monaio\.fr\?/);
    await expect(contact.getByText("contact@monaio.fr", { exact: true })).toBeVisible();
  });
}

test("les mentions légales disent qui édite et qui héberge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Mentions légales" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Éditeur" })).toBeVisible();
  await expect(page.getByText("Matéo Nicoud publie ce site à titre non professionnel.")).toBeVisible();
  await expect(page.getByText("Direction de la publication : Matéo Nicoud.")).toBeVisible();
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
      await expect(navigation.getByRole("link")).toHaveText(ONGLETS.map((o) => o.nom));
      await expect(page.getByRole("link", { name: "Mentions légales" })).toBeVisible();
      await expect(page.getByRole("contentinfo")).toContainText("Publié par Matéo Nicoud");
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
      // Le poids d’une page avant la 3D, qui a son propre budget (scene.spec.ts).
      await page.route("**/scene/scene-*.js", (route) => route.abort());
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
        // La version en texte : axe ne juge pas un texte posé près d’un canvas.
        await page.emulateMedia({ reducedMotion: "reduce" });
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

// L'Accueil en texte (#707) : ses sections, dans l'ordre de #183.
const SECTIONS = [
  "Ce que MonAïo réunit",
  "Pour les structures et les écoles",
  "L’accès",
  "En cours",
  "Les principes et les sources",
  "Héberger ou contribuer",
  "Contact",
];
const BESOINS = [
  "Le suivi des candidatures",
  "Le CV",
  "Les offres",
  "Les entreprises",
  "Le calendrier",
];

const region = (page: Page, nom: string) => page.getByRole("region", { name: nom, exact: true });

test.describe("l’Accueil en texte, sans JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("range ses sections dans l’ordre, chacune lisible par son titre", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(SECTIONS);
    for (const nom of SECTIONS) {
      await expect(region(page, nom)).toBeVisible();
    }
  });

  test("raconte les cinq besoins, chacun avec un exemple annoncé comme fictif", async ({ page }) => {
    const besoins = region(page, "Ce que MonAïo réunit");
    await expect(besoins.getByRole("heading", { level: 3 })).toHaveText(BESOINS);
    for (const nom of BESOINS) {
      const besoin = region(page, nom);
      await expect(besoin.getByRole("figure", { name: /^Exemple fictif/ })).toBeVisible();
    }
  });

  test("range l’offre repérée avec les mises de côté, hors du tri", async ({ page }) => {
    const exemple = region(page, "Les offres").getByRole("figure");
    await expect(exemple).toContainText(/Mises de côté.*Studio Aubépine/s);
  });

  test("garde les entretiens hors du calendrier", async ({ page }) => {
    await expect(region(page, "Le calendrier")).toContainText(
      "Vos entretiens datés restent dans la liste « À faire », hors du calendrier.",
    );
  });

  test("dit en bref comment suivre ses participations dans son agenda", async ({ page }) => {
    await expect(region(page, "Le calendrier")).toContainText(
      "Un lien iCal permet de suivre vos participations dans votre agenda, par exemple Nextcloud.",
    );
  });

  test("appuie sur les ATS, une source peu connue où MonAïo lit les offres", async ({ page }) => {
    const offres = region(page, "Les offres");
    await expect(
      offres.getByRole("heading", { level: 4, name: "Les ATS, une source que peu de gens connaissent" }),
    ).toBeVisible();
    await expect(offres).toContainText(
      "le logiciel avec lequel un employeur publie ses offres et suit les candidatures",
    );
    await expect(offres).toContainText("MonAïo va y lire les offres, directement à la source.");
  });

  test("présente l’extension, qui réunit aussi les offres trouvées ailleurs", async ({ page }) => {
    await expect(region(page, "Les offres")).toContainText("extension de navigateur");
  });

  test("présente les gestes des structures comme des pistes", async ({ page }) => {
    const structures = region(page, "Pour les structures et les écoles");
    await expect(structures).toContainText(
      "Trouver les entreprises à contacter ou à inviter, voir ce qu’elles recrutent, marquer les partenaires : rien de cela n’existe encore. Le projet cherche des structures et des écoles pour le construire avec elles.",
    );
    await expect(structures.getByRole("link", { name: "Parler de vos besoins" })).toBeVisible();
  });

  test("dit comment on accèdera à MonAïo et ce qu’il coûte", async ({ page }) => {
    const acces = region(page, "L’accès");
    await expect(acces).toContainText(
      "MonAïo est en développement. L’accès passera par une structure qui vous accompagne, ou par votre propre installation.",
    );
    await expect(acces).toContainText(
      "Gratuit pour les personnes qui cherchent un emploi. Logiciel libre, sans version payante réservée.",
    );
  });

  test("range sans date dans « En cours » ce qui ne marche pas encore", async ({ page }) => {
    const enCours = region(page, "En cours");
    await expect(enCours.getByRole("listitem")).toContainText([
      "rattachement au conseiller",
      "relecture du CV",
      "statut de recherche",
    ]);
    await expect(enCours.getByRole("listitem")).toHaveCount(3);
    expect(await enCours.innerText()).not.toMatch(
      /\d|janvier|février|mars|avril|mai\b|juin|juillet|août|septembre|octobre|novembre|décembre|bientôt/i,
    );
  });

  test("dit ses principes, sans faire passer le statut de recherche pour disponible", async ({
    page,
  }) => {
    const principes = region(page, "Les principes et les sources");
    const [donnees] = await principes.getByRole("listitem").allInnerTexts();
    expect(donnees).toContain(
      "Les données du candidat ne sont pas vendues, ses données personnelles ne quittent pas l’instance, et la structure ne verra que le statut de recherche qu’elle tiendra et ce que le candidat lui adressera.",
    );
    expect(donnees).toContain("Le statut de recherche est en cours.");
    await expect(principes).toContainText("Le serveur ne scrape jamais");
    await expect(principes).toContainText("sans open core");
    await expect(
      principes.getByRole("list", { name: "Les sources que MonAïo sait lire" }).getByRole("listitem"),
    ).toHaveText([
      "France Travail",
      "Greenhouse",
      "Lever",
      "Ashby",
      "Workable",
      "Choisir le service public",
      "BPCE",
    ]);
  });

  test("dit où en est le code et comment écrire", async ({ page }) => {
    const heberger = region(page, "Héberger ou contribuer");
    await expect(heberger).toContainText("On pourra l’héberger soi-même.");
    await expect(heberger).toContainText("Le code du produit n’est pas encore public.");
    await expect(heberger.getByRole("link", { name: "contact@monaio.fr" })).toBeVisible();
  });

  test("finit sur le contact, la signature et les mentions légales", async ({ page }) => {
    const contact = region(page, "Contact");
    await expect(contact.getByRole("link", { name: "Parler de vos besoins" })).toBeVisible();
    await expect(contact.getByText("contact@monaio.fr", { exact: true })).toBeVisible();
    const pied = page.getByRole("contentinfo");
    await expect(pied).toContainText("Publié par Matéo Nicoud");
    await expect(
      pied.getByRole("link", { name: "L’organisation aio-sloth sur GitHub" }),
    ).toHaveAttribute("href", "https://github.com/aio-sloth");
  });
});

test("n’écrit ni mot écarté, ni ancien nom, ni chiffre de gain", async ({ page }) => {
  for (const { chemin } of PAGES) {
    // Tout ce qui est livré dans la page, adresses des liens comprises.
    const reponse = await page.goto(chemin);
    const html = await reponse!.text();
    const texte = await page.locator("body").innerText();
    expect(html, chemin).not.toMatch(/tilio|aio-softs/i);
    expect(texte, chemin).not.toMatch(/organisme|annonce|%|fois plus|gain de temps|chaînon manquant/i);
  }
});

test("les mentions légales ne reprennent pas la signature de l’Accueil", async ({ page }) => {
  await page.goto("/mentions-legales/");
  await expect(page.getByRole("link", { name: "L’organisation aio-sloth sur GitHub" })).toHaveCount(0);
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

test.describe("la page Démo", () => {
  // Sans JavaScript : la liste triée est dans le HTML reçu.
  const liste = (page: Page) =>
    page.getByRole("list").filter({ has: page.getByRole("heading", { level: 3 }) });

  test("trie les offres fictives et dit pourquoi, même sans JavaScript", async ({
    browser,
    baseURL,
  }) => {
    const contexte = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await contexte.newPage();
    await page.goto("/demo/");
    const offres = liste(page).first().getByRole("listitem").filter({
      has: page.getByRole("heading", { level: 3 }),
    });
    // Les compétences pèsent le plus, puis l'expérience, l'âge et le salaire.
    await expect(offres.getByRole("heading", { level: 3 })).toHaveText([
      "Développeur back-end Python",
      "Développeur back-end Python",
      "Administrateur systèmes Linux",
      "Développeur full stack",
      "Alternance développeur web",
      "Ingénieur DevOps",
    ]);
    await expect(offres.first()).toContainText("Rennes");
    await expect(offres.nth(1)).toContainText("Nantes");
    await expect(offres.first()).toContainText("2 compétences sur 3 demandées dans votre profil");
    await expect(offres.first()).toContainText("Salaire dans votre fourchette");
    await expect(offres.nth(1)).toContainText("Lieu à vérifier");
    await expect(offres.nth(2)).toContainText("Demande 36 mois d’expérience");
    await expect(offres.nth(4)).toContainText("Peu de candidats");
    await expect(offres.nth(4)).toContainText("Débutant accepté");
    await contexte.close();
  });

  test("n’affiche aucune note", async ({ page }) => {
    await page.goto("/demo/");
    const texte = await page.getByRole("main").innerText();
    expect(texte).not.toMatch(/\bscore\b|\bpoints?\b|\d\s*\/\s*(5|10|100)\b|\d\s*%/i);
  });

  test("note et affiche la version d’origine du classement", async ({ page }) => {
    await page.goto("/demo/");
    await expect(page.getByRole("main")).toContainText("classement.py, commit f2738ea du produit");
    await expect(page.getByRole("main")).toContainText("Offres, entreprises et salaires inventés");
  });

  test("annonce l’instance d’essai comme prévue", async ({ page }) => {
    await page.goto("/demo/");
    await expect(page.getByRole("main")).toContainText("Instance d’essai sur demande : prévue.");
  });
});
