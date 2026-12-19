// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Sert le site construit comme le fera GitHub Pages : `index.html` pour un
// dossier, une redirection sans la barre finale, le texte compressé en
// gzip. Les tests de poids mesurent ce qui passe par ici.
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const RACINE = fileURLToPath(new URL("../build", import.meta.url));
const PORT = Number(process.argv[2] ?? 4173);
/** @type {Record<string, string>} */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};

/** @param {string} chemin */
const infos = (chemin) => stat(chemin).catch(() => null);

createServer(async (requete, reponse) => {
  const url = new URL(requete.url ?? "/", "http://localhost");
  let chemin = join(RACINE, normalize(decodeURIComponent(url.pathname)));
  if ((await infos(chemin))?.isDirectory()) {
    if (!url.pathname.endsWith("/")) {
      reponse.writeHead(301, { location: `${url.pathname}/` }).end();
      return;
    }
    chemin = join(chemin, "index.html");
  }
  if (!(await infos(chemin))?.isFile()) {
    reponse.writeHead(404, { "content-type": TYPES[".txt"] }).end("404");
    return;
  }
  const type = TYPES[extname(chemin)] ?? "application/octet-stream";
  let corps = await readFile(chemin);
  /** @type {Record<string, string>} */
  const entetes = { "content-type": type };
  if (![".woff2", ".webp"].includes(extname(chemin))) {
    corps = gzipSync(corps);
    entetes["content-encoding"] = "gzip";
  }
  reponse.writeHead(200, { ...entetes, "content-length": corps.length }).end(corps);
}).listen(PORT);
