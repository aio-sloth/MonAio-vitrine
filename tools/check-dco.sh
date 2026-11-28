#!/bin/sh

# SPDX-FileCopyrightText: 2026 Mateo NICOUD
#
# SPDX-License-Identifier: AGPL-3.0-or-later

# Vérifie que chaque commit d'une plage porte un Signed-off-by
# correspondant à son auteur ou à son committer.
#
#   tools/check-dco.sh                 # plage déduite de la CI, sinon HEAD~1..HEAD
#   tools/check-dco.sh main..HEAD      # plage explicite
#
# Codes de sortie : 0 tout est signé, 1 un commit ne l'est pas,
# 2 la plage est inutilisable (une plage invalide ne doit jamais passer
# pour un succès).
set -eu

range="${1:-}"
if [ -z "$range" ]; then
  if [ -n "${GITHUB_BASE_REF:-}" ]; then
    if ! git fetch -q origin "$GITHUB_BASE_REF"; then
      echo "✗ Impossible de récupérer origin/$GITHUB_BASE_REF." >&2
      exit 2
    fi
    range="origin/${GITHUB_BASE_REF}..HEAD"
  else
    range="HEAD~1..HEAD"
  fi
fi

# Sans ce test, l'échec de git rev-list serait avalé par la substitution
# de commande et la boucle vide conclurait « tout est signé ».
if ! shas=$(git rev-list --no-merges "$range" 2>/dev/null); then
  echo "✗ Plage de commits inutilisable : $range" >&2
  exit 2
fi

if [ -z "$shas" ]; then
  echo "✓ DCO : aucun commit à vérifier dans $range."
  exit 0
fi

fail=0
for sha in $shas; do
  author=$(git show -s --format='%ae' "$sha")
  committer=$(git show -s --format='%ce' "$sha")
  signoffs=$(git show -s --format='%B' "$sha" | grep -i '^Signed-off-by:' || true)

  if printf '%s\n' "$signoffs" | grep -qF "<$author>" ||
    printf '%s\n' "$signoffs" | grep -qF "<$committer>"; then
    continue
  fi

  echo "✗ $(git show -s --format='%h %s' "$sha")"
  echo "  Signed-off-by absent ou ne correspondant ni à $author ni à $committer"
  fail=1
done

if [ "$fail" -ne 0 ]; then
  cat <<'MSG'

Chaque commit doit porter un Signed-off-by correspondant à son auteur
ou à son committer.
  git commit -s                  pour les prochains
  git rebase --signoff <base>    pour rattraper une branche existante

MSG
  exit 1
fi

echo "✓ DCO : tous les commits de $range sont signés."
