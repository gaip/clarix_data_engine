#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# ClarixDataEngine — Full App · Azure Static Web Apps Deploy
# ------------------------------------------------------------
# Deploys the complete Vite/React app (including MDM Studio)
# to Azure Static Web Apps with custom domain support.
# ============================================================

# --- Config (override via env) ---
LOCATION="${LOCATION:-westeurope}"
RG="${RG:-rg-clarix-demo}"
APP_NAME="${APP_NAME:-swa-clarix-demo-$(openssl rand -hex 3)}"
SKU="${SKU:-Free}"

# Sanity check — dist folder must exist
if [ ! -d "dist" ]; then
  echo "❌ dist/ folder not found. Run 'npm run build' first."
  exit 1
fi

echo "🚀 Deploying ClarixDataEngine (Full App + MDM Studio) to Azure"
echo "   Location:        $LOCATION"
echo "   Resource group:  $RG"
echo ""

# --- 1. Resource group ---
echo "📦 [1/3] Creating resource group..."
az group create --name "$RG" --location "$LOCATION" -o none

# --- 2. Storage Account for static hosting ---
echo "💾 [2/3] Creating storage account..."
STORAGE_NAME="stclarix$(openssl rand -hex 4)"
az storage account create \
  --name "$STORAGE_NAME" \
  --resource-group "$RG" \
  --location "$LOCATION" \
  --sku Standard_LRS \
  --kind StorageV2 \
  -o none

# Enable static website hosting
echo "🌐 Enabling static website hosting..."
az storage blob service-properties update \
  --account-name "$STORAGE_NAME" \
  --static-website \
  --index-document index.html \
  --404-document index.html \
  -o none

# --- 3. Upload dist/ to blob storage ---
echo "📤 [3/3] Uploading app content..."
az storage blob upload-batch \
  --account-name "$STORAGE_NAME" \
  --source dist \
  --destination '$web' \
  --overwrite \
  -o none

APP_URL=$(az storage account show \
  --name "$STORAGE_NAME" \
  --resource-group "$RG" \
  --query "primaryEndpoints.web" -o tsv | sed 's|https://||' | sed 's|/$||')

# --- Done ---
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "✅ DEPLOYMENT COMPLETE"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "� App URL:       https://$APP_URL"
echo "🧠 MDM Studio:    https://$APP_URL (Tab: Master Data)"
echo "📊 Pitch Deck:    https://$APP_URL/clarix-pitch-deck.html"
echo "📦 Resource Gp:   $RG"
echo "📍 Location:      $LOCATION"
echo ""
echo "📋 Saved to .azure/deployment-output.txt"

mkdir -p .azure
cat > .azure/deployment-output.txt <<EOF
App URL:         https://$APP_URL
MDM Studio:      https://$APP_URL (Tab: Master Data)
Pitch Deck:      https://$APP_URL/clarix-pitch-deck.html
Resource Group:  $RG
Location:        $LOCATION
Storage Account: $STORAGE_NAME
EOF

# --- Redeploy hint ---
echo ""
echo "ℹ️  To redeploy after changes:"
echo "     npm run build"
echo "     ./deploy-azure.sh"
