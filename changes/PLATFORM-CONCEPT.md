# ClarixDataEngine — Fabric MDM Accelerator for DACH Mid-Market

> **Project scope:** This repository builds a **Vertical MDM Accelerator on Microsoft Fabric** targeted at mid-market European groups with multiple ERPs.
> **Out of scope:** The broader *Cognative Nexus* SAP/Salesforce-scale Golden-Record platform and the *CognativePM* orchestration tool are separate projects; this document does not address them.
> **Status:** Working concept — anchored on two reference engagements (Katadyn, EKZ) and the prototype in this repo.

---

## 1. The Opportunity in One Paragraph

Mid-market European groups (CHF 100M–1B revenue, 3–10 subsidiaries) cannot produce a single global view of customers, products, suppliers, or revenue because their data lives in 4–8 different ERPs (Dynamics BC, Navision, Abacus, Gestimum, SAP B1, etc.). **Microsoft Fabric** gives them a unified data foundation but **no Master Data Management** out of the box. **Informatica / Reltio / Stibo** solve MDM but start at CHF 250k/year and assume an enterprise-scale data team they don't have. **There is no credible mid-market MDM product on Fabric in DACH today.** ClarixDataEngine fills that gap.

---

## 2. Buyer, Problem, Outcome

### 2.1 Target Buyer

- **Role:** CFO or CIO (sometimes Head of Group Controlling).
- **Company shape:** Swiss/German/Austrian group, CHF 100M–1B revenue, 3–10 subsidiaries, mixed legacy ERPs, Microsoft 365 estate, often already on Power BI.
- **Maturity:** Has tried Power BI on raw ERP exports → realised the data underneath is dirty → looking for the layer underneath the dashboards.
- **Triggers:** New CFO, post-acquisition consolidation, audit pressure, monthly close > 2 weeks, failed in-house consolidation project.

### 2.2 The Problem (in their words)

| Pain | Today (IST) | Cost / Risk |
|------|-------------|-------------|
| No global customer view | Each subsidiary keeps its own customer list | Cross-selling impossible, duplicate invoicing, GDPR risk |
| No global product / SKU master | Same product has 3–5 IDs across ERPs | Inventory invisible, demand planning broken |
| Monthly close takes 2–3 weeks | Excel-based consolidation by 2–5 controllers | CHF 200k–500k/year FTE cost, decisions made on stale data |
| No global revenue figure in real time | Aggregation only after month-end | CEO flies blind during the month |
| Compliance fragility | DSGVO/FADP enforced per system, no audit trail | Personal-data risk, audit findings |

### 2.3 The Outcome We Sell

- **One Golden Record per customer, product, supplier** across all subsidiaries.
- **Monthly close from 3 weeks → 3 days.**
- **Real-time global KPI dashboard** (revenue, margin, inventory) in Power BI.
- **Audit-ready lineage** for every consolidated number.
- **CHF 300k–600k/year saved** in manual reporting effort plus duplicated licences.

---

## 3. The Product — ClarixDataEngine

ClarixDataEngine is a **packaged accelerator** that sits on top of Microsoft Fabric. It is not a new platform — Fabric is the platform. Clarix adds the four things Fabric does not provide:

### 3.1 Component Map

| Component | What it does | Repo state |
|-----------|--------------|-----------|
| **Connectors Library** | Production ingestion for Dynamics BC, Navision (2015/2016/2018), Abacus, Gestimum, SAP B1, Dynamics Sales, generic OData/REST/CSV | Skeleton in `@/Users/gaip/gemini_sandbox/ClarixDataEngine/backend/connectors/` — needs hardening |
| **MDM Engine** | Bronze/Silver/Gold transformation, deterministic + probabilistic matching, survivorship rules, Golden Record publication | Demo in `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/data/mdmEngine.ts` — needs probabilistic layer + rule engine |
| **Rule Library (DACH defaults)** | German-language name normalisation, Swiss/EU address parsing, VAT/UID validation, FADP+GDPR consent flags | Not yet built — core IP to develop |
| **Customer-tunable Rule UI** | Web UI for the customer's data steward to tune matching thresholds and survivorship without code | Mock in `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/components/NexusDataEngine.tsx` — needs real backend |

### 3.2 Architecture (target, on real Fabric)

```
ERPs (BC / Navision / Abacus / Gestimum / SAP B1)
        │
        ▼  Clarix Connectors (incremental sync, schema drift, retry)
   ┌─────────────┐
   │   Fabric    │   Bronze (raw)
   │   OneLake   │   Silver (cleansed, normalised)  ← Clarix MDM Engine
   │             │   Gold   (Golden Records)        ← Clarix Rule Library
   └─────────────┘
        │
        ├─► Power BI (executive dashboards)
        ├─► Purview (lineage, audit)
        └─► Customer apps (Cosmos, Search) [optional]
```

**Key principle:** Clarix runs *inside* the customer's Fabric tenant. We never aggregate data across customers. No multi-tenant data lake, no shared models. This is what makes the offering acceptable to compliance-sensitive Swiss/German buyers.

---

## 4. Why Now — Market Timing

- **Microsoft Fabric GA (2024) → mainstream adoption (2025–2027).** Mid-market is now in the evaluation/early-deployment phase. The window for vertical accelerators is **2026–2027**; after that Microsoft's own ISVs and Big-4 accelerators will fill the slot.
- **Synapse roadmap pressure.** Existing Synapse customers must migrate. Every migration is a buying moment for an MDM layer.
- **Mandatory ESG / CSRD reporting (EU 2025+).** Forces consolidation of supplier and product master data across subsidiaries. Synthetic demand driver.
- **Dynamics BC dominance in DACH SMB/mid-market.** A clear consolidation target with a stable schema — easier to productise connectors against.

---

## 5. Competitive Positioning

| Competitor | Their strength | Their weakness in our segment | Our angle |
|-----------|---------------|------------------------------|-----------|
| **Microsoft Fabric (alone)** | Native, cheap, Power BI integrated | No MDM, no matching, no survivorship | We are the missing layer on top |
| **Informatica / Reltio / Stibo** | Enterprise-grade MDM | CHF 250k+/year, enterprise team required, US-centric | We are 1/5 the cost and ship in 3 months |
| **Big-4 (Accenture, Deloitte, KPMG)** | Trust, scale | CHF 500k+/year custom build, no productised IP, slow | Productised, fixed-price, faster |
| **Local data consultancies** | Relationship, language | One-off projects, no reusable IP, no Fabric depth | Same relationship, but with reusable product |
| **Profisee / Semarchy** | Mid-market MDM products | US/FR-focused, no DACH ERP connectors, not Fabric-native | DACH connectors + Fabric-native |

**Defensible moats:**

1. **DACH ERP connector library** (BC, Navision, Abacus, Gestimum, SAP B1) — global vendors won't build this.
2. **German-language master-data rules** — name/address normalisation specific to DE/CH/AT.
3. **Swiss FADP + EU GDPR compliance defaults** — out-of-the-box, audit-ready.
4. **Fabric-native architecture** — runs inside the customer's tenant, no data egress.

---

## 6. Reference Customers

| Customer | Vertical | Subsidiaries / Scope | Role |
|----------|----------|---------------------|------|
| **Katadyn Group** | Outdoor goods / manufacturing | 7 subsidiaries, 6 ERPs (BC, Navision 2015/2016, Abacus, Gestimum) | Manufacturing reference — multi-ERP consolidation |
| **EKZ (Elektrizitätswerke Kt. Zürich)** | Utility | SAP IS-U + GIS + billing | Regulated-industry reference — operational data harmonisation |

These two cover the two most credible expansion verticals (manufacturing groups, utilities). Both are demonstrable in the prototype: see `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/App.tsx:38` for the project switcher.

---

## 7. Commercial Model

### 7.1 Pricing

| Component | Price (CHF) | Recurrence |
|-----------|-------------|-----------|
| **Implementation** (4–6 months, 3–8 ERPs) | 80'000 – 200'000 | One-off |
| **Accelerator subscription** (connector updates, MDM engine, rule library) | 30'000 – 80'000/year | Annual |
| **Optional: managed run** (we operate the Fabric workspace) | 60'000 – 120'000/year | Annual |

### 7.2 Unit Economics (per customer, steady state)

- Implementation gross margin: ~35% (most cost is delivery time).
- Subscription gross margin: ~75% (mostly product engineering amortisation).
- Target mix at month 24: **60% project / 40% subscription**, blended margin ~50%.

### 7.3 Go-to-Market

- **Phase 1 (now → month 6):** Productise from Katadyn + EKZ. Land 1–2 more deals via direct CFO network. Goal: 4 paying logos.
- **Phase 2 (month 6 → 12):** Apply for **Microsoft ISV / Solutions Partner** status, list on Azure Marketplace, activate Microsoft co-sell. Goal: 6–8 logos.
- **Phase 3 (month 12 → 24):** Vertical depth (utilities track via EKZ pattern, manufacturing track via Katadyn pattern). Goal: 12–18 logos, CHF 1.5–2.5M ARR.

---

## 8. 24-Month Trajectory

| Horizon | Customers | Revenue mix | Product state |
|---------|-----------|-------------|---------------|
| **Month 0–6** | 2 (Katadyn, EKZ as references) + 1–2 new | 100% consulting | Demo hardened, first 3 connectors production-ready |
| **Month 6–12** | 4–6 | 80% project, 20% subscription | v1.0 on real Fabric, 5 connectors, audit/lineage |
| **Month 12–24** | 8–12 | 60% project, 40% subscription | v2.0, customer-tunable rule UI, Azure Marketplace listing |
| **Month 24+** | 15–20 | 50/50 | Vertical expansion (utilities + manufacturing tracks) |

**Target ARR at month 24:** CHF 1.5–2.5M, 30–40% blended margin.

---

## 9. Product Gap — What's Missing Today

The current repo is a **convincing demo + two reference engagements**. It is not yet a sellable product. Concrete engineering gaps:

| # | Gap | Why it matters | Effort |
|---|-----|----------------|--------|
| 1 | Real Fabric deployment (not browser TS simulation) | Without this, the Microsoft co-sell story doesn't work | 2–3 months |
| 2 | 5+ production connectors (BC, Navision, Abacus, Gestimum, generic OData) with incremental sync, schema drift, retry | Connectors are the demo-to-production gate | 3–4 months |
| 3 | Probabilistic matching layer (currently deterministic only in `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/data/mdmEngine.ts`) | Real master data is messy; deterministic alone won't reach >85% precision | 1–2 months |
| 4 | Survivorship rules engine (which source wins for which field) | Required for any real MDM deployment | 1 month |
| 5 | Lineage / audit trail (Purview integration) | Regulators and auditors require it; sales blocker without it | 1 month |
| 6 | Customer-facing rule editor UI | Without it, every customer pulls us into bespoke tuning → margin collapse | 2 months |

**Total to v1.0:** ~6–9 months of focused engineering by a small dedicated product team (1 senior data engineer + 1 full-stack + 0.5 PM).

---

## 10. Risks & Mitigations

| Risk | Probability | Mitigation |
|------|-------------|-----------|
| Microsoft ships native Fabric MDM | Medium | DACH-specific connectors + rules stay valuable even if MS adds generic MDM primitives; stay closer to the customer than Microsoft can |
| Bad-fit deal burns 6 months (e.g. hospitality, US, single-ERP) | High without discipline | Written ICP filter; partners say no to non-fit deals |
| Accelerator never escapes demo status (every customer pulls into bespoke) | High without discipline | Dedicated product engineer NOT on billable projects; versioned releases |
| Reference customers don't agree to be quoted | Medium | Negotiate logo/quote rights into the original SoW; offer pricing discount in exchange |
| Talent — finding senior Fabric + MDM engineers in DACH | High | Hybrid team (Swiss-based architect + nearshore engineering), partner with a Fabric-focused boutique |

---

## 11. Decision / Next Steps

**Verdict:** Strong market potential, conditional on (a) productisation discipline, (b) staying narrow on the DACH mid-market multi-ERP buyer, (c) converting Katadyn + EKZ into named references with quotable ROI.

**Immediate next steps (next 60 days):**

1. **Lock the ICP** in one page (buyer, problem, outcome) — derived from §2 of this doc.
2. **Negotiate reference-customer rights** with Katadyn and EKZ (logo + ROI quote + case study).
3. **Pick the v1.0 connector set** (recommend: BC, Navision, generic OData/CSV — covers 80% of DACH mid-market).
4. **Stand up a real Fabric workspace** and migrate `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/data/mdmEngine.ts` into Fabric Notebooks + Lakehouse.
5. **Write the one-page CFO pitch** (drop-in for outbound and Microsoft co-sell).

---

## 12. Relationship to the Local Prototype

| Concept section | Prototype counterpart |
|-----------------|------------------------|
| §3 Connectors | `@/Users/gaip/gemini_sandbox/ClarixDataEngine/backend/connectors/` |
| §3 MDM Engine | `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/data/mdmEngine.ts` |
| §3 Rule UI | `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/components/NexusDataEngine.tsx` |
| §6 Katadyn reference | `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/data/rawSources.json`, `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/components/BusinessCaseDashboard.tsx` |
| §6 EKZ reference | `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/EKZDashboard.tsx`, `@/Users/gaip/gemini_sandbox/ClarixDataEngine/src/ekz/` |

The prototype is the **demo asset** that supports the sales motion. The production product is what's described in §3 and §9 — a Fabric-native deployment, not a browser simulation.

---

## 13. Out of Scope (Explicit)

To preserve focus, the following are explicitly **not** part of this project:

- The broader **Cognative Nexus** Golden-Record platform aimed at SAP / Salesforce enterprise scale — separate project, separate buyer, separate architecture.
- The **CognativePM** orchestration tool — separate product, already in production for project steering.
- Hospitality target architecture (PMS/GMS/Kita-Admin), embedded finance, marketplace economics, network-effect business model — belong to Cognative Nexus, not here.
- US / non-DACH market entry — out of scope for v1.0.

---

## 14. File Map

```
ClarixDataEngine/
├── changes/
│   ├── PLATFORM-CONCEPT.md            # this document — Shape-1 positioning
│   ├── PLATFORM-PROJECT.md            # legacy build log (Cognative Nexus deck — informational)
│   ├── platform-architecture-deck.html # legacy interactive deck (Cognative Nexus — informational)
│   └── platform-network-effect.html   # legacy
├── backend/connectors/                # production connector library (in progress)
├── src/data/mdmEngine.ts              # MDM engine prototype
├── src/components/NexusDataEngine.tsx # rule UI mock
└── README.md                          # Katadyn business case + ROI numbers
```
