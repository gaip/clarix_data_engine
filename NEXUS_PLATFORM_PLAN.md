# 🧭 Nexus Platform — Plan Stratégique & Technique

> **Projet :** EKZ — Fork de ConactivePM → Nexus Platform  
> **Créé :** 30 avril 2026  
> **Dernière mise à jour :** 30 avril 2026  
> **Statut :** 🟡 Discussion / Planification  

---

## 📋 Contexte

Ce document trace l'évolution du projet **EKZPPM** (fork de [ConactivePM](https://github.com/gaip/ConactivePM)) vers une **plateforme intégrée à 3 produits standalone** pour le client EKZ.

### Repos concernés
| Repo | URL | État |
|------|-----|------|
| **Nexus PM** (base) | https://github.com/gaip/ConactivePM | ✅ Fonctionnel, fork actif |
| **Nexus Cloud Engine** | https://github.com/gaip/ConactiveNexusCloudEngine | 🔴 Vide — à construire |
| **Nexus Data Engine** | https://github.com/gaip/ConactiveNexusDataEngine | 🔴 Non évalué — à construire |

---

## 🏗️ Situation Actuelle (EKZPPM)

### Ce qui est déjà en place

| Composant | État | Détails |
|-----------|------|---------|
| **Backend FastAPI** | ✅ Fonctionnel | Python 3.11, PostgreSQL, Azure OpenAI GPT-4 |
| **Frontend Micro-frontend** | ✅ Fonctionnel | React 19, Vite 5, 5 micro-apps (`host-shell`, `command-center`, `dashboard`, `jira-epics`, `sap-procurement`) |
| **Intégrations** | ✅ Partielles | Jira, SAP S/4HANA, Azure DevOps, MS Project, Microsoft Graph |
| **Connecteurs Cloud** | ✅ Partiels | `azure_connector.py`, `aws_connector.py`, `gcp_connector.py` |
| **Déploiement Azure** | ✅ Actif | Container Apps, ACR, Key Vault, CI/CD GitHub Actions |
| **AI Agents** | ✅ Basiques | `pm_agent_v2.py`, `analytics_agent.py` |
| **Testing Hub** | ✅ Fonctionnel | Playwright cloud via GitHub Actions |
| **Auth** | ✅ Partielle | Microsoft Graph / Entra ID (`graph_client.py`) |
| **Infra IaC** | ✅ Présente | Bicep (`infra/main.bicep`), Terraform (`Connactive/`) |

### Stack technique actuelle
| Couche | Technologie |
|--------|-------------|
| Backend | FastAPI 0.109, Python 3.11, Uvicorn |
| Frontend | React 19, Vite 7, Node 20 |
| Base de données | PostgreSQL (Azure Flexible Server) |
| AI | Azure OpenAI (GPT-4) |
| Container | Docker → Azure Container Registry |
| Hosting | Azure Container Apps — West Europe |
| CI/CD | GitHub Actions → ACR → Container App |

---

## 🏛️ Vision — La Plateforme Nexus

```
┌─────────────────────────────────────────────────────────────────┐
│                       NEXUS PLATFORM                            │
│                  nexus.ekz.ch (cible)                           │
├──────────────────┬──────────────────┬───────────────────────────┤
│  NEXUS PM        │  NEXUS CLOUD     │  NEXUS DATA               │
│  (standalone)    │  ENGINE          │  ENGINE                   │
│  /pm             │  (standalone)    │  (standalone)             │
│                  │  /cloud          │  /data                    │
│  ─ Gestion proj  │  ─ Azure/AWS/GCP │  ─ Pipelines données      │
│  ─ Risques       │  ─ Infra IaC     │  ─ Data Catalog           │
│  ─ Portfolio     │  ─ Monitoring    │  ─ Analytics              │
│  ─ AI PM Agent   │  ─ Cost Control  │  ─ Data Quality           │
│  ─ Intégrations  │  ─ Compliance    │  ─ Export BI              │
└──────────────────┴──────────────────┴───────────────────────────┘
                           │
               ┌───────────┴───────────┐
               │    NEXUS CORE LAYER   │
               │  ─ Auth partagée      │
               │  ─ Shared UI Kit      │
               │  ─ API Gateway        │
               │  ─ Event Bus          │
               │  ─ Azure OpenAI GPT-4 │
               └───────────────────────┘
```

---

## 🧩 Les 3 Produits Standalone

### 1️⃣ Nexus PM
> **Base :** EKZPPM actuel — le plus avancé

**Ce que c'est :** Outil de gestion de projet AI-powered pour chefs de projet et PMO

**Features standalone :**
- Dashboard projets / Portfolio view
- Gestion risques & milestones
- Intégrations Jira, SAP S/4HANA, Azure DevOps
- AI PM Agent (GPT-4) — recommandations, analyse de risques
- Reporting automatisé
- Testing Hub (Playwright cloud)

**Marché cible EKZ :** PMO interne, chefs de projet IT & procurement

**Repo :** `nexus-pm` (= EKZPPM renommé)

---

### 2️⃣ Nexus Cloud Engine
> **Base :** ConactiveNexusCloudEngine (vide) + connecteurs existants dans EKZPPM

**Ce que c'est :** Plateforme de gouvernance et d'opérations cloud multi-cloud

**Features standalone :**
- Vue unifiée Azure / AWS / GCP (connecteurs déjà partiels)
- Gestion IaC (Bicep, Terraform) — templates et déploiements
- Monitoring coûts & alertes (Azure Cost Management)
- Compliance & Security posture
- Landing Zone management (déjà `landing-zone-kunde01-dokumentation.md`)
- FinOps dashboard

**Marché cible EKZ :** Équipes infrastructure, Cloud Architects, FinOps

**Repo :** `nexus-cloud-engine` (= ConactiveNexusCloudEngine à scaffolder)

---

### 3️⃣ Nexus Data Engine
> **Base :** ConactiveNexusDataEngine + connecteur SAP renforcé

**Ce que c'est :** Plateforme de données — ingestion, qualité, catalogue et analytics

**Features standalone :**
- Connecteurs de données (SAP, ERP, databases)
- Pipelines ETL/ELT visuels (React Flow)
- Data Catalog & data lineage
- Data Quality scoring automatisé
- Analytics & dashboards self-service
- Export vers BI (Power BI, Grafana, etc.)

**Marché cible EKZ :** Data Analysts, Data Engineers, métiers SAP

**Repo :** `nexus-data-engine` (= ConactiveNexusDataEngine à scaffolder)

---

## 🏗️ Architecture Technique Cible

### Structure des repos
```
GitHub (gaip org ou client EKZ)
├── nexus-pm/              ← EKZPPM fork renommé
├── nexus-cloud-engine/    ← ConactiveNexusCloudEngine (à construire)
├── nexus-data-engine/     ← ConactiveNexusDataEngine (à construire)
└── nexus-core/            ← Shared: auth, UI kit, tokens, API gateway
```

### Architecture Frontend — Micro-frontends fédérés
```
nexus.ekz.ch (cible)
├── /           → Nexus Hub (portal landing, navigation inter-produits)
├── /pm         → Nexus PM (= host-shell actuel)
├── /cloud      → Nexus Cloud Engine (nouveau)
└── /data       → Nexus Data Engine (nouveau)
```
**Technologie :** Module Federation via `@originjs/vite-plugin-federation` — le `host-shell` existant sert de base

### Architecture Backend — API Gateway + services
```
api.nexus.ekz.ch (cible)
├── /pm-api         → Backend PM (FastAPI actuel — port 8000)
├── /cloud-api      → Backend Cloud Engine (nouveau FastAPI)
├── /data-api       → Backend Data Engine (nouveau FastAPI)
└── /gateway        → Azure API Management (ou Traefik)
```

### Auth partagée
- **Azure Entra ID** (déjà intégré via `graph_client.py`)
- JWT cross-produit avec claims de rôles par produit
- SSO transparent entre les 3 apps

### Données
- **PostgreSQL par produit** (isolation complète)
- Données inter-produits via API (pas de DB partagée)
- Event Bus (Azure Service Bus) pour les événements cross-produit en Phase 4

---

## 🔧 Décisions Techniques Arrêtées

| Question | Décision | Justification |
|----------|----------|---------------|
| Monorepo ou multi-repo ? | **Multi-repo** | Indépendance de déploiement par produit |
| Frontend partagé ? | **Module Federation** | `host-shell` existant, Vite 5 |
| Base de données | **PostgreSQL par produit** | Isolation, pas de couplage fort |
| Authentification | **Azure Entra ID** | Déjà en place, SSO natif |
| Cloud | **Azure-first** | Infrastructure existante |
| AI | **Azure OpenAI GPT-4** partagé | Via nexus-core shared module |
| Naming/domaine | `nexus-pm`, `nexus-cloud`, `nexus-data` | Cohérence plateforme |

---

## 📅 Roadmap par Phases

### Phase 1 — Fondations & Renommage
**Durée estimée :** 2-3 semaines  
**Statut :** � En cours — démarré le 30.04.2026

- [ ] Décider le branding final (EKZ Nexus ? Nexus by EKZ ? autre ?)
- [x] Renommer EKZPPM → **Nexus PM** (login screen, sidebar logo — configs Docker/CI à faire)
- [x] Créer les design tokens Nexus (`frontend/packages/core/tokens.js`) — couleurs, typographie, produits, spacing
- [x] Exporter les tokens depuis `@cognative/core` (`index.js`)
- [x] **Nexus Hub** créé (`NexusHub.jsx`) — portal landing page avec les 3 produits, roadmap, quick access
- [x] Nexus Hub enregistré dans la navigation (section Platform → `⬡ Nexus Hub`)
- [x] Renommer package `@cognative/core` → `@nexus/core` (12 fichiers mis à jour, lock file régénéré)
- [x] Mettre en place l'API Gateway (Azure API Management configuré via OpenAPI)
- [ ] Auth unifiée Entra ID — JWT avec claims multi-produit
- [ ] Clarifier la licence avec le client (fork ConactivePM)

### Phase 2 — Nexus Cloud Engine
**Durée estimée :** 4-6 semaines  
**Statut :** 🟡 In Progress

- [ ] Scaffolding backend FastAPI (`nexus-cloud-engine/backend/`)
- [ ] Migrer / extraire les connecteurs cloud (`azure_connector.py`, `aws_connector.py`, `gcp_connector.py`)
- [x] Frontend standalone micro-app Vite (Scaffolding done)
- [x] Dashboard coûts Azure (FinOps UI intégré)
- [x] Vue Landing Zones (Visualisateur Hub & Spoke intégré)
- [x] Compliance & security posture basique (Dashboard Defender for Cloud)
- [x] Déploiement Azure Container Apps indépendant (Azure Static Web Apps: https://white-hill-0706a2003.7.azurestaticapps.net)
- [x] CI/CD GitHub Actions dédié

### Phase 3 — Nexus Data Engine
**Durée estimée :** 4-6 semaines  
**Statut :** 🟢 Complété (Prototype MVP)

- [x] Évaluer l'état exact du repo `ConactiveNexusDataEngine` (Repo évalué, scaffolding réalisé en local)
- [x] Scaffolding backend + connecteur SAP renforcé (backend/ FastAPI + sap_connector.py implémenté)
- [x] Pipelines ETL visuels (via CSS/Flexbox prototype)
- [x] Data Catalog basique (métadonnées, search)
- [x] Data Quality scoring automatisé (MDM Scorecard)
- [x] Intégration avec Nexus PM (Command Center Tab)
- [x] Export Power BI / Grafana (Connection panel)
- [x] Déploiement indépendant (Azure Static Web Apps: https://white-stone-0ac66d403.7.azurestaticapps.net)

### Phase 4 — Intégration Plateforme
**Durée estimée :** 3-4 semaines  
**Statut :** 🟡 In Progress

- [ ] Event Bus inter-produits (Azure Service Bus)
- [ ] Widgets cross-app (ex: alerte Cloud Engine visible dans Nexus PM)
- [ ] Dashboard plateforme unifié (Nexus Hub enrichi)
- [ ] Single Sign-On complet et fluide
- [ ] Documentation client complète & guide d'onboarding
- [ ] Tests E2E cross-produit (extension du Testing Hub)

---

## 💡 Proposition de Valeur (Market Fit)

### Pour EKZ — Utilité directe
| Produit | Problème résolu | Valeur délivrée |
|---------|----------------|-----------------|
| **Nexus PM** | Suivi projets IT/SAP fragmenté entre outils | Vue unifiée + AI recommendations en temps réel |
| **Nexus Cloud Engine** | Coûts cloud opaques, multi-cloud non gouverné | FinOps + gouvernance + compliance automatisée |
| **Nexus Data Engine** | Données SAP/ERP en silos, pas d'analytics agile | Self-service data + qualité mesurée + export BI |

### Positionnement Produit
- **Standalone** : Chaque produit peut être vendu, déployé et utilisé séparément
- **Platform** : 10x plus de valeur quand les 3 sont connectés (données cross-produit)
- **EKZ-first** : Configuration custom EKZ (SAP S/4HANA, Azure Suisse, procurement)
- **White-label ready** : Architecture permettant de servir d'autres clients après EKZ

---

## ⚠️ Points d'Attention & Risques

| Point | Priorité | Action requise |
|-------|----------|----------------|
| **Branding** — Nom "EKZ" dans le code vs "Nexus Platform" | 🔴 Haute | Décider avant de multiplier les repos |
| **ConactiveNexusCloudEngine vide** | 🟡 Moyenne | Scaffolding complet à prévoir en Phase 2 |
| **ConactiveNexusDataEngine** — état inconnu | 🟡 Moyenne | Évaluer le repo avant de planifier Phase 3 |
| **Licence** — Fork de ConactivePM | 🔴 Haute | Clarifier avec le client (usage commercial) |
| **Données réelles EKZ** | 🔴 Haute | Ne pas connecter les vraies données SAP avant validation sécurité |
| **C'est un environnement de test** | 🟡 Moyenne | Séparer infra test / prod dès Phase 1 |
| **Azure SWA "Green Build" Trap** | 🔴 Haute | S'assurer que le package.json est à jour. Si `npm run build` échoue (ex: package manquant), Azure SWA peut déployer le dossier `src` brut au lieu de `dist`, créant un écran blanc ("MIME type error") malgré un pipeline vert. |

---

## 🗣️ Historique des Décisions

| Date | Décision | Contexte |
|------|----------|---------|
| 01.05.2026 | Azure SWA Fallback Documentation | Documenter le piège de la "pipeline verte mais écran blanc" dû aux dépendances manquantes dans Azure SWA. |
| 01.05.2026 | API Gateway via Azure APIM | Azure API Management choisi pour fédérer /pm, /cloud, /data (OpenAPI spec générée) |
| 30.04.2026 | Plan initial validé en discussion | Architecture 3 produits standalone + plateforme intégrée |
| 30.04.2026 | Multi-repo choisi | Indépendance de déploiement prioritaire |
| 30.04.2026 | Azure-first confirmé | Infrastructure existante à capitaliser |
| 30.04.2026 | Phase 1 implémentation démarrée | Design tokens (`tokens.js`), `NexusHub.jsx` portal, App.jsx rebranding — 5 edits appliqués |
| 30.04.2026 | `@cognative/core` conservé (pas renommé) | Renommer → `@nexus/core` casserait 17 imports — prévu en étape dédiée après stabilisation |
| 30.04.2026 | `@cognative/core` → `@nexus/core` renommé | 12 fichiers mis à jour (package.json × 6, imports JSX × 4, tokens.js commentaire, lock file) |
| 30.04.2026 | Politique de Sécurité (One-Way Traffic) | Blocage strict de l'egress (Data Exfiltration) par défaut. Exporte de données soumis à un waiver/risque client. |

---

## 📝 Notes & Questions Ouvertes

- [x] **Accès aux repos** `ConactiveNexusCloudEngine` et `ConactiveDataEngine` vérifiés (les deux repos ont été générés avec succès et contiennent l'UI initiale)
- [ ] **Nom final** de la plateforme pour EKZ à confirmer
- [ ] **Budget et timeline** EKZ à confirmer pour ajuster la roadmap
- [ ] **Environnement Azure EKZ** — utiliser la subscription existante ou créer une nouvelle ?
- [ ] **n8n** — intégrer dans Nexus Data Engine ou garder standalone ?

---

*Document vivant — mettre à jour à chaque décision ou avancement.*  
*Dernière mise à jour : 30 avril 2026*
