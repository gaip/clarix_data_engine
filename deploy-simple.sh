#!/usr/bin/env bash
set -euo pipefail

# Simplified Azure deployment using existing resources
STORAGE_NAME="stclarixdemo$(date +%s)"
RG="rg-clarix-demo"

if [ ! -d "dist" ]; then
  echo "❌ Run 'npm run build' first"
  exit 1
fi

echo "🚀 Deploying to Azure Storage Static Website"
echo "   Storage: $STORAGE_NAME"
echo "   RG: $RG"
echo ""

# Create storage with minimal parameters
echo "💾 Creating storage account..."
az storage account create \
  --name "$STORAGE_NAME" \
  --resource-group "$RG" \
  --location westeurope \
  --sku Standard_LRS \
  --output none

# Enable static website
echo "🌐 Enabling static website..."
az storage blob service-properties update \
  --account-name "$STORAGE_NAME" \
  --static-website \
  --index-document index.html \
  --output none

# Upload files
echo "📤 Uploading files..."
az storage blob upload-batch \
  --account-name "$STORAGE_NAME" \
  --source dist \
  --destination '$web' \
  --auth-mode login \
  --overwrite \
  --output none

# Get URL
URL=$(az storage account show \
  --name "$STORAGE_NAME" \
  --resource-group "$RG" \
  --query "primaryEndpoints.web" -o tsv)

echo ""
echo "✅ DEPLOYED"
echo "🌐 URL: $URL"
echo "🧠 MDM Studio: ${URL} (Tab: Master Data)"
echo ""
