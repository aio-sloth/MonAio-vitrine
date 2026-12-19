<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Site de MonAïo

Les sources du site `monaio.fr` : SvelteKit en génération statique,
TypeScript strict, Tailwind. La scène en 3D de l’Accueil (`src/scene/`,
three.js) se construit à part, dans `static/scene/` : relancez
`npm run scene` après l’avoir modifiée en développement.

## Travailler sur le site

Node.js 22.17 ou plus récent.

```bash
npm ci
npx playwright install chromium   # une fois
npm run dev                       # http://localhost:5173
npm run check                     # types
npm test                          # construit le site, puis le teste
npm run build && npm run servir   # le site construit : http://localhost:4173 (les tests lisent MONAIO_TEST_PORT)
```

Les tests observent le site construit tel qu'un visiteur le reçoit.

## Ce que le site s'interdit

Aucune requête vers un autre serveur, aucun cookie, aucune statistique,
aucun formulaire.

## Contribuer

Chaque commit porte un `Signed-off-by`, au titre du
[Developer Certificate of Origin](https://developercertificate.org/) :
`git commit -s`. La CI le vérifie avec `tools/check-dco.sh`.

## Licences

Le code est sous [AGPL, version 3 ou ultérieure](LICENSE). La police
Figtree est sous [SIL Open Font License 1.1](static/licences/figtree-OFL.txt),
three.js sous [licence MIT](static/licences/three-MIT.txt).
Chaque fichier déclare sa licence, en en-tête ou dans `REUSE.toml`.
