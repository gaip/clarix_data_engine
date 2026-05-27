#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# ClarixDataEngine — Pitch Deck · Azure Container Apps Deploy
# ------------------------------------------------------------
# Static single-file HTML deck (changes/clarix-pitch-deck.html)
# served via nginx on Azure Container Apps in Switzerland North.
# No backend, no database — pure static site.
# ============================================================

# --- Config (override via env) ---
LOCATION="${LOCATION:-switzerlandnorth}"
RG="${RG:-rg-clarix-pitch}"
SUFFIX="${SUFFIX:-$(openssl rand -hex 3)}"
ACR_NAME="acrclarix${SUFFIX}"
ENV_NAME="cae-clarix-${SUFFIX}"
LOG_NAME="log-clarix-${SUFFIX}"
APP_NAME="ca-clarix-pitch"
IMAGE_NAME="clarix-pitch:latest"
DOCKERFILE="Dockerfile.pitch"

# Sanity check — the deck must exist
if [ ! -f "changes/clarix-pitch-deck.html" ]; then
  echo "❌ changes/clarix-pitch-deck.html not found. Run from repo root."
  exit 1
fi
if [ ! -f "$DOCKERFILE" ]; then
  echo "❌ $DOCKERFILE not found. Run from repo root."
  exit 1
fi

echo "🚀 Deploying ClarixDataEngine Pitch Deck to Azure"
echo "   Location:        $LOCATION"
echo "   Resource group:  $RG"
echo "   Suffix:          $SUFFIX"
echo ""

# --- 1. Resource group ---
echo "📦 [1/5] Creating resource group..."
az group create --name "$RG" --location "$LOCATION" -o none

# --- 2. Container registry ---
echo "🏗  [2/5] Creating container registry: $ACR_NAME..."
az acr create --resource-group "$RG" --name "$ACR_NAME" --sku Basic --admin-enabled true -o none
ACR_LOGIN_SERVER=$(az acr show -n "$ACR_NAME" --query loginServer -o tsv)
echo "   ACR: $ACR_LOGIN_SERVER"

# --- 3. Build & push image via ACR Tasks (no local Docker needed) ---
echo "🔨 [3/5] Building & pushing pitch-deck image (via ACR Tasks)..."
az acr build \
  --registry "$ACR_NAME" \
  --image "$IMAGE_NAME" \
  --file "$DOCKERFILE" \
  . -o none

# --- 4. Container Apps environment (reuse existing or create new) ---
echo "📊 [4/5] Resolving Container Apps environment..."
EXISTING_ENV_ID=$(az containerapp env list --query "[?location=='Switzerland North' || location=='switzerlandnorth'] | [0].id" -o tsv 2>/dev/null)

if [ -n "$EXISTING_ENV_ID" ]; then
  EXISTING_ENV_NAME=$(basename "$EXISTING_ENV_ID")
  echo "   ♻️  Reusing existing env: $EXISTING_ENV_NAME"
  ENV_REF="$EXISTING_ENV_ID"
else
  echo "   🆕 No existing env found — creating $ENV_NAME..."
  az monitor log-analytics workspace create \
    --resource-group "$RG" --workspace-name "$LOG_NAME" \
    --location "$LOCATION" -o none
  LOG_ID=$(az monitor log-analytics workspace show -g "$RG" -n "$LOG_NAME" --query customerId -o tsv)
  LOG_KEY=$(az monitor log-analytics workspace get-shared-keys -g "$RG" -n "$LOG_NAME" --query primarySharedKey -o tsv)

  az containerapp env create \
    --name "$ENV_NAME" --resource-group "$RG" --location "$LOCATION" \
    --logs-workspace-id "$LOG_ID" --logs-workspace-key "$LOG_KEY" \
    -o none
  ENV_REF="$ENV_NAME"
fi

# --- 5. Container App (static pitch deck) ---
echo "🚀 [5/5] Deploying container app..."
ACR_PASSWORD=$(az acr credential show -n "$ACR_NAME" --query 'passwords[0].value' -o tsv)

az containerapp create \
  --name "$APP_NAME" --resource-group "$RG" --environment "$ENV_REF" \
  --image "${ACR_LOGIN_SERVER}/${IMAGE_NAME}" \
  --registry-server "$ACR_LOGIN_SERVER" \
  --registry-username "$ACR_NAME" \
  --registry-password "$ACR_PASSWORD" \
  --target-port 80 --ingress external \
  --min-replicas 1 --max-replicas 2 \
  --cpu 0.25 --memory 0.5Gi \
  -o none

APP_FQDN=$(az containerapp show -n "$APP_NAME" -g "$RG" --query 'properties.configuration.ingress.fqdn' -o tsv)

# --- Done ---
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "✅ DEPLOYMENT COMPLETE"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "🎨 Pitch Deck:  https://$APP_FQDN"
echo "🩺 Health:      https://$APP_FQDN/healthz"
echo "📦 Resource Gp: $RG"
echo "🏗  ACR:         $ACR_LOGIN_SERVER"
echo ""
echo "📋 Saved to .azure/deployment-output.txt"

mkdir -p .azure
cat > .azure/deployment-output.txt <<EOF
Pitch Deck URL:  https://$APP_FQDN
Health Endpoint: https://$APP_FQDN/healthz
Resource Group:  $RG
Location:        $LOCATION
ACR:             $ACR_LOGIN_SERVER
Container App:   $APP_NAME
Env Name:        $ENV_NAME
Suffix:          $SUFFIX
EOF

# --- Redeploy hint ---
echo ""
echo "ℹ️  To redeploy after editing changes/clarix-pitch-deck.html:"
echo "     az acr build --registry $ACR_NAME --image $IMAGE_NAME --file $DOCKERFILE ."
echo "     az containerapp update -n $APP_NAME -g $RG --image ${ACR_LOGIN_SERVER}/${IMAGE_NAME}"
