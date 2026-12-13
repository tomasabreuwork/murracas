#!/usr/bin/env bash
# Compila o site e publica a pasta out/ no ramo gh-pages (GitHub Pages).
set -euo pipefail
cd "$(dirname "$0")/.."
npx next build
touch out/.nojekyll
REMOTE=$(git remote get-url origin)
MSG="Deploy $(git rev-parse --short HEAD)"
cd out
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "$MSG"
git push -f "$REMOTE" gh-pages
rm -rf .git
echo "Publicado: https://tomasabreuwork.github.io/murracas/"
