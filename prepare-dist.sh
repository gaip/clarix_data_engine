#!/bin/bash
# Script pour préparer la structure dist/ avant le build Docker
# Pitch deck à la racine, app complète dans /demo

set -e

echo "🔨 Building Vite app..."
npm run build

echo "📁 Réorganisation de dist/..."
# Créer le dossier demo
mkdir -p dist/demo

# Déplacer l'app Vite dans demo/
mv dist/index.html dist/demo/
mv dist/assets dist/demo/

# Corriger les chemins des assets dans demo/index.html (de /assets/ vers /demo/assets/)
sed -i '' 's|/assets/|/demo/assets/|g' dist/demo/index.html

# Copier le pitch deck à la racine
cp changes/clarix-pitch-deck.html dist/index.html

echo "✅ Structure dist/ préparée:"
ls -lh dist/
echo ""
echo "📂 dist/demo/:"
ls -lh dist/demo/

echo ""
echo "🔍 Vérification du contenu:"
echo "--- dist/index.html (pitch deck) ---"
head -3 dist/index.html
echo ""
echo "--- dist/demo/index.html (app) ---"
head -3 dist/demo/index.html
