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
// Le contact termine chaque page ; sur l'Accueil, il se titre « Parlons de vos besoins ».
const PAGES = [
  { chemin: "/", titre: TITRE, contact: "Parlons de vos besoins" },
  { chemin: "/decouvrir/", titre: "Découvrir l’outil", contact: "Contact" },
  { chemin: "/mentions-legales/", titre: "Mentions légales", contact: "Contact" },
];
const ONGLETS = [
  { nom: "Accueil", chemin: "/", titre: TITRE },
  { nom: "Découvrir l’outil", chemin: "/decouvrir/", titre: "Découvrir l’outil" },
];
// 150 Ko transférés par page, police comprise. « Découvrir l’outil » porte
// ses captures : 420 Ko en tout, une fois toutes chargées, à densité 1 (396 Ko
// mesurés avec les cinq parcours, #746). Un écran dense reçoit les versions @2x,
// environ deux fois plus lourdes (#743).
const BUDGET_PAGE = 150_000;
const BUDGET_DECOUVRIR = 420_000;
// Sur écran dense (2x), les captures @2x pèsent environ le double.
const BUDGET_DECOUVRIR_DENSE = 830_000;

// Le point le plus clair du fond Halo, le moins favorable au texte.
const HALO = "#3a1730";

// Les images différées ne partent qu'à l'approche : on parcourt la page.
const toutDefiler = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
  });
  await page.waitForLoadState("networkidle");
};

const policeChargee = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => true));

const premierEcran = (page: Page) => [
  page.getByRole("heading", { level: 1, name: TITRE }),
  page.getByText(
    "Un logiciel libre pour suivre ses candidatures, adapter son CV et trier les offres. Les données du candidat ne sont pas vendues.",
  ),
  page.getByText("Logiciel libre indépendant.", { exact: true }),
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
  // Au premier écran et au contact.
  expect(liens).toHaveLength(2);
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

test.describe("les deux onglets", () => {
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
    await page.goto("/decouvrir/");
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

  test("ne proposent plus « Nous écrire » en haut", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner").getByText("Nous écrire")).toHaveCount(0);
  });
});

for (const { chemin, contact: titreContact } of PAGES) {
  test(`${chemin} se termine par le contact, adresse affichée à côté`, async ({ page }) => {
    await page.goto(chemin);
    const contact = page.getByRole("region", { name: titreContact, exact: true });
    const lien = contact.getByRole("link", { name: "Parler de vos besoins" });
    expect(await lien.getAttribute("href")).toMatch(/^mailto:contact@monaio\.fr\?/);
    await expect(contact.getByText("contact@monaio.fr", { exact: true })).toBeVisible();
  });

  test(`${chemin} propose la visio et dit l’instance d’essai prévue`, async ({ page }) => {
    await page.goto(chemin);
    const contact = page.getByRole("region", { name: titreContact, exact: true });
    await expect(contact).toContainText("Je peux vous montrer l’outil en visio, avec des données fictives.");
    await expect(contact).toContainText(
      "MonAïo est en cours de développement. Instance d’essai sur demande : prévue.",
    );
    await expect(contact).not.toContainText(/bientôt|\b20\d\d\b/i);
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

    const budget = chemin === "/decouvrir/" ? BUDGET_DECOUVRIR : BUDGET_PAGE;
    test(`pèse au plus ${budget / 1000} Ko transférés, police comprise`, async ({ page }) => {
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
      await toutDefiler(page);
      const recu = await Promise.all(reponses);
      expect(recu.some((r) => r.url.endsWith(".woff2")), "la police est comptée").toBe(true);
      const total = recu.reduce((somme, r) => somme + r.octets, 0);
      test.info().annotations.push({ type: "poids", description: `${total} octets` });
      console.log(`${chemin} : ${total} octets transférés`);
      expect(total).toBeLessThanOrEqual(budget);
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

// L'Accueil en texte : ses sections, dans l'ordre de #739 (3D, avancement,
// contact, bas de page).
const SECTIONS = [
  "Ce que MonAïo réunit",
  "Où en est MonAïo",
  "Parlons de vos besoins",
  "L’accès",
  "Les principes et les sources",
  "Héberger ou contribuer",
];
const ETAPES = [
  "Suivre ses candidatures au même endroit",
  "Adapter son CV et garder la version envoyée",
  "Trier les offres et voir pourquoi",
  "Ajouter une offre vue ailleurs",
  "Repérer les entreprises où candidater",
  "Suivre les événements professionnels dans son calendrier",
  "Être relié à son conseiller",
  "Faire relire son CV par son conseiller",
  "Demander de l’aide à sa structure",
  "Une IA pour vous assister, sans vous inventer une vie",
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
    // Le contact vient après la barre d'avancement, et le bas de page après le contact.
    const ordre = await page.evaluate(() =>
      ["avancement", "contact", "acces", "principes", "heberger"].map(
        (id) => document.getElementById(id)!.getBoundingClientRect().top + scrollY,
      ),
    );
    expect(ordre).toEqual([...ordre].sort((a, b) => a - b));
  });

  test("liste les dix étapes, le compte se calcule et le relevé est daté", async ({ page }) => {
    const avancement = region(page, "Où en est MonAïo");
    await expect(avancement.getByRole("heading", { level: 3 })).toContainText(ETAPES);
    await expect(avancement).toContainText("5 étapes sur 10 fonctionnent");
    await expect(avancement).toContainText("D’après les essais du 28 novembre 2026");
    // Chaque ligne dit son état, qui compte les étapes qui fonctionnent.
    await expect(avancement.getByText("Fonctionne", { exact: true })).toHaveCount(5);
    await expect(avancement.getByText("Construite, à essayer", { exact: true })).toHaveCount(1);
    await expect(avancement.getByText("En cours", { exact: true })).toHaveCount(2);
    await expect(avancement.getByText("Prévue", { exact: true })).toHaveCount(2);
  });

  test("laisse lire le texte de chaque étape", async ({ page }) => {
    const avancement = region(page, "Où en est MonAïo");
    const textes = [
      "Vos candidatures tiennent dans un seul suivi",
      "Votre CV de départ ne change pas.",
      "Deux offres reconnues comme semblables tiennent sur une carte.",
      "MonAïo garde son titre, l’entreprise, le lieu et le lien, jamais son texte.",
      "La vue ne liste pas toutes les entreprises.",
      "Un lien iCal ajoute vos participations à un agenda comme Nextcloud.",
      "La structure peut déjà inviter son équipe par un lien.",
      "Le rattachement n’a pas d’écran",
      "Rien n’est utilisable.",
      "Le but est une aide qui vous assiste et vous laisse la main.",
    ];
    for (const texte of textes) await expect(avancement.getByText(texte).first()).toBeVisible();
  });

  test("écrit chaque étape en deux paragraphes, sans le mot « besoin »", async ({ page }) => {
    const etapes = region(page, "Où en est MonAïo").locator("li", { has: page.getByRole("heading", { level: 3 }) });
    await expect(etapes).toHaveCount(10);
    for (const etape of await etapes.all()) {
      // Situation puis ce que fait MonAïo ; « Ce qui manque » vient après son titre.
      await expect(etape.locator(".recit > p:not(h4 ~ p)")).toHaveCount(2);
      expect(await etape.textContent()).not.toMatch(/besoin|bientôt/i);
    }
  });

  test("garde les entretiens hors du calendrier et n’y promet pas ce qui reste à essayer", async ({ page }) => {
    const avancement = region(page, "Où en est MonAïo");
    await expect(avancement).toContainText("Les entretiens ne sont pas encore dans ce calendrier.");
    await expect(avancement).toContainText("L’arrivée des événements depuis France Travail reste à essayer.");
  });

  test("dit comment on accèdera à MonAïo et ce qu’il coûte", async ({ page }) => {
    const acces = region(page, "L’accès");
    await expect(acces).toContainText(
      "L’accès passera par une structure qui vous accompagne, ou par votre propre installation.",
    );
    await expect(acces).toContainText(
      "Gratuit pour les personnes qui cherchent un emploi. Logiciel libre, sans version payante réservée.",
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
    expect(donnees).toContain("Ce partage du statut est prévu.");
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
    const contact = region(page, "Parlons de vos besoins");
    await expect(contact.getByRole("link", { name: "Parler de vos besoins" })).toBeVisible();
    await expect(contact.getByText("contact@monaio.fr", { exact: true })).toBeVisible();
    const pied = page.getByRole("contentinfo");
    await expect(pied).toContainText("Publié par Matéo Nicoud");
    await expect(
      pied.getByRole("link", { name: "L’organisation aio-sloth sur GitHub" }),
    ).toHaveAttribute("href", "https://github.com/aio-sloth");
  });
});

test.describe("les étapes de la barre d’avancement s’ouvrent au premier plan", () => {
  const ligne = (page: Page, nom: string) => page.getByRole("button", { name: new RegExp(`^${nom}`) });
  const fiche = (page: Page) => page.getByRole("dialog");

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Le script a rangé le texte : chaque ligne est un bouton.
    await expect(page.getByRole("button", { name: /^Suivre ses candidatures/ })).toBeVisible({ timeout: 10_000 });
    await ligne(page, "Une IA pour vous assister").scrollIntoViewIfNeeded();
  });

  test("au clavier : Entrée ouvre, Échap ferme, le focus revient à la ligne, la page ne bouge pas", async ({ page }) => {
    const bouton = ligne(page, "Trier les offres");
    await bouton.focus();
    const avant = { y: await page.evaluate(() => scrollY), boite: await bouton.boundingBox() };
    await page.keyboard.press("Enter");
    await expect(fiche(page)).toBeVisible();
    await expect(fiche(page).getByRole("heading", { level: 3, name: "Trier les offres et voir pourquoi" })).toBeVisible();
    await expect(fiche(page)).toContainText("Deux offres reconnues comme semblables tiennent sur une carte.");
    await expect(fiche(page)).toContainText("Exemple fictif");
    await page.keyboard.press("Escape");
    await expect(fiche(page)).toBeHidden();
    await expect(bouton).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(avant.y);
    expect(await bouton.boundingBox()).toEqual(avant.boite);
  });

  test("la croix, un clic à côté et le retour d’Android la ferment", async ({ page }) => {
    const bouton = ligne(page, "Être relié à son conseiller");
    for (const fermer of [
      () => fiche(page).getByRole("button", { name: "Fermer" }).click(),
      // Un point du voile, hors de la fiche.
      () => page.mouse.click(2, 2),
      // Le retour d'Android arrive à la page comme l'événement `cancel` du dialogue.
      () => fiche(page).evaluate((d) => d.dispatchEvent(new Event("cancel", { cancelable: true }))),
    ]) {
      const y = await page.evaluate(() => scrollY);
      await bouton.click();
      await expect(fiche(page)).toBeVisible();
      await expect(fiche(page)).toContainText("Aucun écran ne relie encore un candidat à son conseiller.");
      await fermer();
      await expect(fiche(page)).toBeHidden();
      await expect(bouton).toBeFocused();
      expect(await page.evaluate(() => scrollY)).toBe(y);
    }
  });

  test("une étape qui ne fonctionne pas montre Aïo en chantier, sans scène", async ({ page }) => {
    await ligne(page, "Demander de l’aide").click();
    await expect(fiche(page).getByRole("img", { name: /En construction/ })).toBeVisible();
    await expect(fiche(page).getByText("Exemple fictif")).toHaveCount(0);
  });

  test("animations réduites : la fiche s’ouvre et se ferme sans mouvement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ligne(page, "Suivre ses candidatures").click();
    await expect(fiche(page)).toBeVisible();
    expect(await fiche(page).evaluate((d) => d.getAnimations().length)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(fiche(page)).toBeHidden();
  });

  test("à 360 px, rien ne déborde, fiche ouverte", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await ligne(page, "Adapter son CV").click();
    await expect(fiche(page)).toBeVisible();
    await policeChargee(page);
    const depassement = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      fiche: document.querySelector<HTMLElement>("[data-dedans]")!.scrollWidth - document.querySelector<HTMLElement>("[data-dedans]")!.clientWidth,
    }));
    expect(depassement.page).toBeLessThanOrEqual(0);
    expect(depassement.fiche).toBeLessThanOrEqual(0);
  });

  test("ne viole aucune règle axe, fiche ouverte", async ({ page }) => {
    await ligne(page, "Suivre les événements").click();
    await expect(fiche(page)).toBeVisible();
    // Le fondu d'ouverture mélange les couleurs : on attend qu'il finisse.
    await fiche(page).evaluate((d) => Promise.all(d.getAnimations({ subtree: true }).filter((a) => a.effect!.getComputedTiming().iterations !== Infinity).map((a) => a.finished)));
    const { violations } = await new AxeBuilder({ page }).include("dialog").analyze();
    expect(violations).toEqual([]);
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

test.describe("les petits défauts de l’Accueil (#770)", () => {
  test.use({ viewport: { width: 360, height: 640 }, javaScriptEnabled: false });

  test("les liens du bas de page se touchent du doigt", async ({ page }) => {
    await page.goto("/");
    const liens = [
      page.getByRole("link", { name: "contact@monaio.fr" }).last(),
      page.getByRole("link", { name: "voir les licences" }),
    ];
    for (const lien of liens) {
      const boite = await lien.boundingBox();
      expect(boite?.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("dit « en développement » deux fois au plus, version en texte", async ({ page }) => {
    await page.goto("/");
    const texte = await page.locator("body").innerText();
    expect((texte.match(/En développement|en cours de développement/g) ?? []).length).toBeLessThanOrEqual(2);
  });
});

// « Découvrir l’outil » : les cinq parcours, avec captures (#743, #746).
test.describe("Découvrir l’outil", () => {
  const GESTES = [
    "Ajouter une candidature faite ailleurs",
    "Tout voir au même endroit",
    "Changer l’état",
    "Dater un entretien, garder ses notes",
    "Retrouver l’entretien dans «\u00a0À faire\u00a0»",
    "Relire l’historique",
    "Saisir son CV une fois",
    "Retoucher le titre et le résumé pour une candidature",
    "Masquer une expérience",
    "Voir l’aperçu avant d’envoyer",
    "Garder la version envoyée",
    "Relire ce qui a changé",
    "Voir ses offres, les plus pertinentes d’abord",
    "Lire pourquoi une offre vous est proposée",
    "Coller le lien et saisir l’essentiel",
    "La retrouver dans les mises de côté",
    "Voir les entreprises qui recrutent probablement",
    "Préparer une candidature spontanée",
  ];

  test("déroule les gestes des cinq parcours dans l’ordre, sans JavaScript", async ({ browser, baseURL }) => {
    const contexte = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await contexte.newPage();
    await page.goto("/decouvrir/");
    const parcours = await page.getByRole("heading", { level: 2 }).allInnerTexts();
    expect(parcours.slice(0, 5)).toEqual([
      "Suivre ses candidatures",
      "Adapter son CV à une candidature",
      "Trier les offres et voir pourquoi",
      "Garder une offre vue ailleurs",
      "Repérer les entreprises où candidater",
    ]);
    const titres = await page.getByRole("heading", { level: 3 }).allInnerTexts();
    expect(titres.map((t) => t.trim())).toEqual(GESTES);
    await contexte.close();
  });

  test("donne un texte alternatif à chaque capture, sans l’ancien nom ni le canal « Annonce »", async ({
    page,
  }) => {
    await page.goto("/decouvrir/");
    const images = await page.getByRole("main").getByRole("img").all();
    expect(images).toHaveLength(GESTES.length);
    for (const image of images) {
      const alt = (await image.getAttribute("alt")) ?? "";
      expect(alt.length).toBeGreaterThan(30);
      expect(alt).not.toMatch(/tilio|annonce/i);
    }
    await expect(page.getByRole("main")).not.toContainText(/tilio|annonce/i);
  });

  test("sert chaque capture lisible, depuis le site", async ({ page, baseURL }) => {
    await page.goto("/decouvrir/");
    await toutDefiler(page);
    const images = await page.getByRole("main").getByRole("img").all();
    for (const image of images) {
      expect(await image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThanOrEqual(480);
      const src = new URL((await image.getAttribute("src"))!, page.url());
      expect(src.host).toBe(new URL(baseURL!).host);
    }
  });

  test("reprend les limites des étapes, dont la liste d’entreprises abonnée", async ({ page }) => {
    await page.goto("/decouvrir/");
    const main = page.getByRole("main");
    await expect(main.getByText("Ce qui manque.")).toHaveCount(2);
    await expect(main).toContainText("une liste d’entreprises abonnée. Sans liste, la vue reste vide.");
    await expect(main).toContainText("La vue ne liste pas toutes les entreprises.");
    await expect(main).toContainText("dans les logiciels de recrutement des employeurs, n’a pas encore été essayée");
  });

  test("dit « Prévue » pour ce qui ne fonctionne pas encore", async ({ page }) => {
    await page.goto("/decouvrir/");
    await expect(page.getByRole("heading", { name: "Pas encore dans le parcours" })).toBeVisible();
    await expect(page.getByRole("main").getByText("Prévue.", { exact: false })).toHaveCount(3);
    await expect(page.getByRole("main")).not.toContainText(/bientôt/i);
  });

  test("ne rend aucune capture cliquable", async ({ page }) => {
    await page.goto("/decouvrir/");
    await expect(page.getByRole("main").getByRole("img")).toHaveCount(GESTES.length);
    await expect(page.getByRole("main").locator("a img")).toHaveCount(0);
  });

  test("aligne les captures sur la même colonne, au même bord droit", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/decouvrir/");
    await toutDefiler(page);
    const cadres = await page.getByRole("main").locator("figure").all();
    expect(cadres).toHaveLength(GESTES.length);
    const boites = await Promise.all(cadres.map((c) => c.boundingBox()));
    const gauches = new Set(boites.map((b) => Math.round(b!.x)));
    const droites = new Set(boites.map((b) => Math.round(b!.x + b!.width)));
    expect(gauches.size).toBe(1);
    expect(droites.size).toBe(1);
  });

  test("sert la version 2x sur un écran dense, plus nette que l’affichage", async ({ browser, baseURL }) => {
    const contexte = await browser.newContext({ baseURL, deviceScaleFactor: 2 });
    const page = await contexte.newPage();
    await page.goto("/decouvrir/");
    await toutDefiler(page);
    for (const image of await page.getByRole("main").getByRole("img").all()) {
      const { courant, naturelle, affichee } = await image.evaluate((el: HTMLImageElement) => ({
        courant: el.currentSrc,
        naturelle: el.naturalWidth,
        affichee: el.getBoundingClientRect().width,
      }));
      expect(courant).toContain("@2x.webp");
      // Chrome rend la largeur naturelle divisée par la densité du srcset.
      expect(naturelle).toBeGreaterThanOrEqual(affichee - 1);
    }
    await contexte.close();
  });

  test("sert les captures du téléphone sous 768 px, au poids du budget", async ({ browser, baseURL }) => {
    const contexte = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 } });
    const page = await contexte.newPage();
    const reponses: Promise<number>[] = [];
    page.on("requestfinished", (requete) => {
      reponses.push(requete.sizes().then((t) => t.responseBodySize + t.responseHeadersSize));
    });
    await page.route("**/scene/scene-*.js", (route) => route.abort());
    await page.goto("/decouvrir/", { waitUntil: "networkidle" });
    await toutDefiler(page);
    for (const image of await page.getByRole("main").getByRole("img").all()) {
      const { courant, naturelle, affichee } = await image.evaluate((el: HTMLImageElement) => ({
        courant: el.currentSrc,
        naturelle: el.naturalWidth,
        affichee: el.getBoundingClientRect().width,
      }));
      expect(courant).toMatch(/\/m-[a-z-]+\.webp$/);
      expect(naturelle).toBeGreaterThanOrEqual(affichee);
    }
    const total = (await Promise.all(reponses)).reduce((somme, o) => somme + o, 0);
    expect(total).toBeLessThanOrEqual(BUDGET_DECOUVRIR);
    await contexte.close();
  });

  for (const [nom, viewport] of [
    ["bureau", { width: 1280, height: 800 }],
    ["téléphone", { width: 390, height: 844 }],
  ] as const) {
    test(`pèse au plus ${BUDGET_DECOUVRIR_DENSE / 1000} Ko sur un écran dense (${nom})`, async ({ browser, baseURL }) => {
      const contexte = await browser.newContext({ baseURL, viewport, deviceScaleFactor: 2 });
      const page = await contexte.newPage();
      const reponses: Promise<number>[] = [];
      page.on("requestfinished", (requete) => {
        reponses.push(requete.sizes().then((t) => t.responseBodySize + t.responseHeadersSize));
      });
      await page.route("**/scene/scene-*.js", (route) => route.abort());
      await page.goto("/decouvrir/", { waitUntil: "networkidle" });
      await toutDefiler(page);
      const total = (await Promise.all(reponses)).reduce((somme, o) => somme + o, 0);
      test.info().annotations.push({ type: "poids", description: `${total} octets` });
      console.log(`écran dense, ${nom} : ${total} octets transférés`);
      expect(total).toBeLessThanOrEqual(BUDGET_DECOUVRIR_DENSE);
      await contexte.close();
    });
  }

  test("sert la version 2x des captures du téléphone sur un écran dense", async ({ browser, baseURL }) => {
    const contexte = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    const page = await contexte.newPage();
    await page.goto("/decouvrir/");
    await toutDefiler(page);
    for (const image of await page.getByRole("main").getByRole("img").all()) {
      expect(await image.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/\/m-[a-z-]+@2x\.webp$/);
    }
    await contexte.close();
  });

  for (const taille of [
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 },
  ]) {
    test(`n’agrandit aucune capture à ${taille.width} px, et les aligne`, async ({ page }) => {
      await page.setViewportSize(taille);
      await page.goto("/decouvrir/");
      await toutDefiler(page);
      const droites = new Set<number>();
      for (const image of await page.getByRole("main").getByRole("img").all()) {
        const { naturelle, affichee } = await image.evaluate((el: HTMLImageElement) => ({
          naturelle: el.naturalWidth,
          affichee: el.getBoundingClientRect().width,
        }));
        // Pas de zoom : jamais plus large que la capture elle-même.
        expect(affichee).toBeLessThanOrEqual(naturelle + 1);
      }
      for (const cadre of await page.getByRole("main").locator("figure").all()) {
        const boite = (await cadre.boundingBox())!;
        droites.add(Math.round(boite.x + boite.width));
      }
      expect(droites.size).toBe(1);
    });
  }

  test("garde chaque capture dans la largeur à 360 px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/decouvrir/");
    await toutDefiler(page);
    for (const image of await page.getByRole("main").getByRole("img").all()) {
      const boite = (await image.boundingBox())!;
      expect(boite.x).toBeGreaterThanOrEqual(0);
      expect(boite.x + boite.width).toBeLessThanOrEqual(360);
    }
  });
});
