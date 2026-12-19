// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// La scène en 3D de l'Accueil : quand elle se charge, quand la version en
// texte la remplace, et ce qu'elle ne doit jamais recouvrir. La seule
// couture ajoutée : à la demande, la scène donne ses rectangles à l'écran.
import { expect, test, type Page } from "@playwright/test";
import { DECLIC, ECRANS, palier, positionDe, progressionA } from "../src/scene/deroule.js";
import type { Rect, Releve } from "../src/scene/scene.js";

const TITRE =
  "Offres, candidatures, CV, entreprises : toute votre recherche d’emploi au même endroit.";
// 300 Ko transférés pour la 3D.
const BUDGET_SCENE = 300_000;

// La CI n'a pas de carte graphique : la 3D est forcée, rendue par le processeur.
test.use({ launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

test("la course raccourcie : position et progression se répondent, le déclic dure plus longtemps", () => {
  for (const ecran of [640, 768, 1080]) {
    let avant = -1;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const y = positionDe(p, ecran);
      expect(y).toBeGreaterThan(avant);
      avant = y;
      expect(progressionA(y, ecran)).toBeCloseTo(Math.min(1, p), 6);
    }
    // Le « ! » : une plage dix fois plus longue qu'à vitesse égale.
    const duree = positionDe(DECLIC[1], ecran) - positionDe(DECLIC[0], ecran);
    expect(duree).toBeCloseTo(10 * (DECLIC[1] - DECLIC[0]) * ECRANS * ecran, 3);
    // La course tient en six écrans environ.
    expect(positionDe(1, ecran) / ecran).toBeLessThan(7);
  }
});

const toile = (page: Page) => page.locator("[data-toile]");
const exemple = (page: Page) =>
  page.getByRole("region", { name: "Le suivi des candidatures" }).getByText("Fonderie des Alizés");

function suivreLaScene(page: Page) {
  const demandes: string[] = [];
  page.on("request", (r) => {
    if (/\/scene\/scene-/.test(r.url())) demandes.push(r.url());
  });
  return demandes;
}

async function versionEnTexte(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: TITRE })).toBeVisible();
  await expect(page.getByRole("link", { name: "Parler de vos besoins" }).first()).toBeVisible();
  await expect(toile(page)).toBeHidden();
  // Le suivi se lit à l'état rangé.
  await expect(exemple(page)).toBeVisible();
  expect((await exemple(page).boundingBox())!.width).toBeGreaterThan(40);
}

async function forcer(page: Page) {
  await page.addInitScript(() => (window.forcerScene = true));
  await page.goto("/");
  await page.waitForFunction(() => !!window.sceneAio, null, { timeout: 30_000 });
}

test.describe("la version en texte remplace la 3D", () => {
  const cas: [string, (page: Page) => Promise<unknown>][] = [
    ["les animations sont réduites", (page) => page.emulateMedia({ reducedMotion: "reduce" })],
    [
      "l’appareil économise ses données",
      (page) =>
        page.addInitScript(() =>
          Object.defineProperty(navigator, "connection", { value: { saveData: true } }),
        ),
    ],
    [
      "l’appareil a peu de mémoire",
      (page) =>
        page.addInitScript(() =>
          Object.defineProperty(navigator, "deviceMemory", { value: 1 }),
        ),
    ],
    [
      "la 3D n’est pas accélérée",
      (page) =>
        page.addInitScript(() => {
          const dorigine = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...reste: unknown[]) {
            return type === "webgl2" ? null : (dorigine as Function).call(this, type, ...reste);
          } as typeof dorigine;
        }),
    ],
  ];

  for (const [quand, preparer] of cas) {
    test(`quand ${quand}`, async ({ page }) => {
      const demandes = suivreLaScene(page);
      await preparer(page);
      await page.goto("/", { waitUntil: "networkidle" });
      await versionEnTexte(page);
      expect(demandes).toEqual([]);
    });
  }

  test("quand la scène échoue", async ({ page }) => {
    // La 3D est demandée, mais le navigateur ne peut pas la dessiner.
    await page.addInitScript(() => {
      window.forcerScene = true;
      HTMLCanvasElement.prototype.getContext = ((type: string) =>
        type === "2d" ? null : null) as typeof HTMLCanvasElement.prototype.getContext;
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await versionEnTexte(page);
  });

  test("quand le script de la 3D est bloqué", async ({ page }) => {
    await page.route("**/scene/**", (route) => route.abort());
    await page.goto("/", { waitUntil: "networkidle" });
    await versionEnTexte(page);
  });
});

test("la 3D n’appelle aucun tiers, ne dépose aucun cookie et tient son budget", async ({
  page,
  context,
  baseURL,
}) => {
  const requetes: string[] = [];
  const poids: Promise<number>[] = [];
  context.on("request", (r) => requetes.push(r.url()));
  page.on("requestfinished", (r) => {
    if (r.url().includes("/scene/")) {
      poids.push(r.sizes().then((t) => t.responseBodySize + t.responseHeadersSize));
    }
  });
  await forcer(page);
  await page.waitForLoadState("networkidle");
  const hote = new URL(baseURL!).host;
  // Les `data:` sont dessinées dans la page : rien ne part.
  expect(requetes.filter((u) => !u.startsWith("data:") && new URL(u).host !== hote)).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  const total = (await Promise.all(poids)).reduce((a, b) => a + b, 0);
  console.log(`3D : ${total} octets transférés`);
  expect(total).toBeGreaterThan(50_000);
  expect(total).toBeLessThanOrEqual(BUDGET_SCENE);
});

// Les textes, la navigation et les boutons qui se voient à cet instant.
async function obstacles(page: Page): Promise<{ nom: string; r: Rect }[]> {
  const cibles = [
    page.getByRole("banner").getByRole("link"),
    page.getByRole("banner").getByText("MonAïo", { exact: true }),
    page.getByRole("main").getByRole("heading"),
    page.getByRole("main").getByRole("paragraph"),
    page.getByRole("main").getByRole("link"),
    page.getByRole("main").getByRole("figure").getByText(/^Exemple fictif/),
    page.getByText("contact@monaio.fr", { exact: true }),
    page.getByText("Faites défiler."),
  ];
  const lus = await Promise.all(
    cibles.map((cible) =>
      cible.evaluateAll((elements) =>
        elements.flatMap((e) => {
          let opacite = 1;
          for (let n: Element | null = e; n; n = n.parentElement) {
            const style = getComputedStyle(n);
            opacite *= Number(style.opacity);
            if (style.clipPath !== "none" || style.visibility === "hidden") return [];
          }
          const b = e.getBoundingClientRect();
          if (opacite < 0.5 || b.width < 2 || b.bottom < 0 || b.top > innerHeight) return [];
          const nom = (e.textContent ?? "").trim().slice(0, 40);
          return [{ nom, r: { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom } }];
        }),
      ),
    ),
  );
  return lus.flat();
}

const recouvrement = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)));

// La course raccourcie : le « ! » du déclic s'y joue plus lentement que le reste.
async function allerA(page: Page, p: number) {
  const ecran = (await page.viewportSize())!.height;
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), positionDe(p, ecran));
  // La scène rejoint la position, et les textes finissent leur fondu.
  await page.waitForTimeout(700);
  // Sur une machine lente, un écran figé ressemble à une scène posée : on
  // attend de vraies images, des cartes immobiles et la fin des fondus.
  await page.evaluate(
    () =>
      new Promise<void>((fini) => {
        let avant = "";
        let immobiles = 0;
        const limite = performance.now() + 4000;
        const image = () => {
          const cartes = window.sceneAio?.releve().cartes ?? [];
          const ici = JSON.stringify(cartes.map((c) => [c.x0, c.y0, c.x1, c.y1].map((v) => Math.round(v / 3))));
          immobiles = ici === avant ? immobiles + 1 : 0;
          avant = ici;
          const fondu = document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === "running");
          if ((immobiles >= 3 && !fondu) || performance.now() > limite) fini();
          else requestAnimationFrame(image);
        };
        requestAnimationFrame(image);
      }),
  );
}

const releve = (page: Page): Promise<Releve> => page.evaluate(() => window.sceneAio!.releve());

async function defauts(page: Page, p: number) {
  const s = await releve(page);
  const textes = await obstacles(page);
  const liste: string[] = [];
  if (s.visageCache > 0) liste.push(`à ${p}, visage caché à ${Math.round(s.visageCache * 100)} %`);
  for (const forme of [s.aio, ...s.symboles, ...s.cartes]) {
    for (const t of textes) {
      const px = recouvrement(forme, t.r);
      if (px > 1) liste.push(`à ${p}, « ${t.nom} » recouvert de ${Math.round(px)} px`);
    }
  }
  return { liste: [...new Set(liste)], releve: s, textes: textes.length };
}

// Les paliers où tout est posé : chaque cran de la couronne, puis le suivi rangé.
const RANGES = [...[0, 1, 2, 3, 4].map(palier), 0.95, 1];
const POSITIONS = [...Array.from({ length: 21 }, (_, i) => i / 20), ...RANGES].sort((a, b) => a - b);

for (const taille of [
  { width: 360, height: 640 },
  { width: 390, height: 760 },
  { width: 768, height: 1024 },
  { width: 1024, height: 700 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
]) {
  test(`la scène ne recouvre ni texte ni bouton à ${taille.width} × ${taille.height}`, async ({ page }) => {
    test.setTimeout(360_000);
    await page.setViewportSize(taille);
    await forcer(page);
    const trouves: string[] = [];
    // À la descente, puis à la remontée.
    for (const p of [...POSITIONS, 0.75, 0.55, 0.45, 0.25, 0]) {
      await allerA(page, p);
      const d = await defauts(page, p);
      expect(d.textes, `des textes se voient à ${p}`).toBeGreaterThan(0);
      trouves.push(...d.liste);
      if (RANGES.includes(p)) {
        for (const carte of d.releve.cartes) {
          if (recouvrement(d.releve.aio, carte) > 1) trouves.push(`à ${p}, Aïo recouvre une carte`);
        }
        for (const forme of [d.releve.aio, ...d.releve.cartes]) {
          if (forme.x0 < -1 || forme.x1 > taille.width + 1 || forme.y1 > taille.height + 1) {
            trouves.push(`à ${p}, la scène sort de l’écran`);
          }
        }
      }
    }
    expect([...new Set(trouves)]).toEqual([]);
  });
}

test("le contrôle voit une collision provoquée, sur le visage et sur un texte", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await forcer(page);
  await allerA(page, palier(2));
  expect((await defauts(page, palier(2))).liste).toEqual([]);

  await page.evaluate(() => window.sceneAio!.temoin("visage"));
  await page.waitForTimeout(500);
  expect((await releve(page)).visageCache).toBeGreaterThan(0);

  // La scène rangée laisse le texte à gauche : la pousser là doit se voir.
  await page.evaluate(() => window.sceneAio!.temoin("texte"));
  await allerA(page, 0.95);
  expect((await defauts(page, 0.95)).liste.join()).toContain("recouvert");
});

test("avec la 3D, les textes se relaient et le suivi reste lisible sans les yeux", async ({ page }) => {
  await forcer(page);
  await expect(toile(page)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: TITRE })).toBeInViewport();
  // L'exemple n'est plus montré, mais le lecteur d'écran le garde.
  await expect(exemple(page)).toBeAttached();
  expect((await exemple(page).boundingBox())!.width).toBeLessThanOrEqual(600);
  await allerA(page, 0.95);
  await expect(
    page.getByRole("region", { name: "Le suivi des candidatures" }).getByText("Chacune garde son état, son historique daté et vos notes."),
  ).toBeInViewport();
  // Après la scène, la suite de l'Accueil défile normalement.
  const avancement = page.getByRole("heading", { level: 2, name: "Où en est MonAïo" });
  await avancement.scrollIntoViewIfNeeded();
  await expect(avancement).toBeInViewport();
});

for (const taille of [
  { width: 1366, height: 768 },
  { width: 360, height: 640 },
]) {
  test(`avec la 3D, le premier écran se voit sans défiler à ${taille.width} px`, async ({ page }) => {
    await page.setViewportSize(taille);
    await forcer(page);
    for (const element of [
      page.getByRole("heading", { level: 1, name: TITRE }),
      page.getByText("Le code n’est pas encore public."),
      page.getByRole("link", { name: "Parler de vos besoins" }).first(),
      page.getByText("contact@monaio.fr", { exact: true }).first(),
    ]) {
      await expect(element).toBeInViewport({ ratio: 1 });
    }
  });
}

test("au clavier, le contact du premier écran revient à l’écran avec le focus", async ({ page }) => {
  await forcer(page);
  await allerA(page, 0.5);
  await page.getByRole("link", { name: "Parler de vos besoins" }).first().focus();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("la 3D qui arrive ne déplace pas la barre d’avancement sous les yeux de qui la lit", async ({ page }) => {
  await page.addInitScript(() => (window.forcerScene = true));
  // Avant que la page ait fini de charger, donc avant que le script de la 3D agisse.
  await page.goto("/#avancement", { waitUntil: "domcontentloaded" });
  const titre = page.getByRole("heading", { level: 2, name: "Où en est MonAïo" });
  const avant = (await titre.boundingBox())!.y;
  await page.waitForFunction(() => !!window.sceneAio, null, { timeout: 30_000 });
  expect(Math.abs((await titre.boundingBox())!.y - avant)).toBeLessThanOrEqual(2);
});

test.describe("au toucher", () => {
  test.use({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });

  const titres = ["Suivi des candidatures", "CV modulable", "Offres réunies", "Annuaire des entreprises", "Événements professionnels"];

  test("dans la couronne, un geste vif montre l’objet suivant, sans en sauter", async ({ page }) => {
    await forcer(page);
    const doigt = await page.context().newCDPSession(page);
    const glisser = async (de: number, a: number) => {
      const point = (y: number) => [{ x: 195, y }];
      await doigt.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(de) });
      await doigt.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(a) });
      await doigt.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const titre = (nom: string) => page.locator("[data-cran] .titre", { hasText: nom });
    await page.evaluate((y) => scrollTo(0, y), positionDe(palier(0), 760));
    await expect(titre(titres[0]!)).toBeInViewport();
    await expect(page.locator("[data-cran][data-visible] .titre")).toHaveText(titres[0]!);
    for (const nom of titres.slice(1)) {
      await glisser(600, 200);
      await expect(page.locator("[data-cran][data-visible] .titre")).toHaveText(nom);
    }
    for (const nom of titres.slice(0, -1).reverse()) {
      await glisser(200, 600);
      await expect(page.locator("[data-cran][data-visible] .titre")).toHaveText(nom);
    }
  });
});

for (const taille of [
  { width: 1280, height: 800 },
  { width: 360, height: 640 },
]) {
  test(`avec la 3D, la page s’arrête au pied de page à ${taille.width} px`, async ({ page }) => {
    await page.setViewportSize(taille);
    await forcer(page);
    const bas = await page.evaluate(async () => {
      scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((fin) => setTimeout(fin, 300));
      const pied = document.querySelector("footer")!.getBoundingClientRect();
      return { document: document.documentElement.scrollHeight, pied: pied.bottom + scrollY };
    });
    expect(bas.document - bas.pied).toBeLessThanOrEqual(2);
  });
}

test("en mouvement réduit, la page garde sa hauteur", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const bas = await page.evaluate(() => ({
    document: document.documentElement.scrollHeight,
    pied: document.querySelector("footer")!.getBoundingClientRect().bottom + scrollY,
  }));
  expect(bas.document - bas.pied).toBeLessThanOrEqual(2);
});

test("avec la 3D, « en développement » reste dit deux fois au plus", async ({ page }) => {
  await forcer(page);
  const texte = await page.locator("body").innerText();
  expect((texte.match(/En développement|en cours de développement/g) ?? []).length).toBeLessThanOrEqual(2);
});
