# Katadyn Group — Konsolidiertes Projektdossier
> **Erstellt:** 23.–24. April 2026
> **Autor:** conactive GmbH
> **Projekt:** Katadyn Intelligent Data Platform — Machbarkeitsstudie
> **Status:** IST-Analyse (Phase 1)

---

## Inhaltsverzeichnis

1. [Unternehmensstruktur & Portfolio](#1-unternehmensstruktur--portfolio)
2. [Data Lake Architektur (Azure Fabric)](#2-data-lake-architektur)
3. [Intelligent Data Platform Vision](#3-intelligent-data-platform-vision)
4. [Core Business Workflows](#4-core-business-workflows)
5. [Implementation Roadmap](#5-implementation-roadmap)
6. [Sales Pitch (5-Minuten Version)](#6-sales-pitch)
7. [Use Case: Produktionsoptimierung](#7-use-case-produktionsoptimierung)
8. [PM Steuerung via CognativePM](#8-pm-steuerung-via-cognativepm)
9. [Visuelle Assets](#9-visuelle-assets)

---

## 1. Unternehmensstruktur & Portfolio

### 7 Tochtergesellschaften

| Subsidiary | ERP System | CRM | Standort |
|------------|-----------|-----|----------|
| Katadyn (KD) | Dynamics BC | Dynamics Sales | Schweiz |
| Katadyn Nordamerika (KNA) | Dynamics BC | — | USA |
| KASIA | Dynamics BC | — | Asien |
| Spectra Watermakers | Navision 2015 | — | USA |
| Micropur | Navision 2016 | — | EU |
| Optimus | Abacus | — | Schweiz |
| SteriPEN | Gestimum | — | Frankreich |

### Portfolio Matrix — IST vs. SOLL

**IST-Zustand:** 6 verschiedene ERP-Systeme, keine zentrale Datenplattform
- 🟢 **Stays / Confirmed:** Dynamics BC (KD, KNA, KASIA)
- 🟡 **Migration Target TBD:** Ergebnis der Vorstudie (AP2/AP3)
- 🔴 **Will be replaced:** Legacy-Systeme (Navision 2015/2016, Abacus, Gestimum)

**SOLL-Zustand:** Azure Fabric Data Layer verbindet alle Systeme

---

## 2. Data Lake Architektur

### Azure Fabric · Bronze/Silver/Gold

```
┌─────────────────┐     ┌───────────────────────────────┐     ┌──────────────────┐
│     SOURCES      │     │         DATA LAYER             │     │  ANALYTICS LAYER │
│                  │     │                                │     │                  │
│  ERP             │     │  ┌─────────────────────┐      │     │  Power BI        │
│  • Dynamics 365  │────►│  │   Azure Fabric       │      │────►│                  │
│  • Abacus        │     │  │   Data Lake          │      │     │  Agentic AI      │
│  • Navision      │     │  └─────────────────────┘      │     │  Organization    │
│                  │     │                                │     │                  │
│  CRM             │     │  ┌────────┬────────┬────────┐ │     └──────────────────┘
│  • Dynamics      │────►│  │ Bronze │ Silver │  Gold  │ │
│    Sales Ent.    │     │  └────────┴────────┴────────┘ │
│                  │     │                                │
│  Other           │     │  ┌─────────────────────────┐  │
│  • Flat files    │────►│  │  AI Module               │  │
│  • Other tools   │     │  │  Azure ML → Deploy Models│  │
│  • Gestimum      │     │  └─────────────────────────┘  │
└─────────────────┘     └───────────────────────────────┘
```

### Datenfluss
- **Bronze:** Rohdaten aus allen 6+ Quellsystemen (unverändert)
- **Silver:** Bereinigt, dedupliziert, standardisiert (Data Quality Engine)
- **Gold:** Business-ready Daten für Reports, KI, Dashboards

---

## 3. Intelligent Data Platform Vision

### conactive Integration Engine = das Herz

| Komponente | Funktion |
|------------|----------|
| **MDM** | Golden Records für Kunden, Produkte, Lieferanten über 7 Subsidiaries |
| **Data Quality** | Automatische Bereinigung, Deduplizierung |
| **API Orchestration** | REST/OData/SOAP verbindet alle Systeme |
| **Azure Fabric** | Bronze/Silver/Gold Data Lake |
| **Azure ML** | Training + Inference für Anomaly Detection, Forecasting |
| **Power BI** | Self-Service Analytics für Management |
| **Agentic AI** | Automatisierte Entscheidungsunterstützung |

---

## 4. Core Business Workflows

| WF | Name | Priorität | Timeline | Business Impact |
|----|------|-----------|----------|-----------------|
| **WF1** | Sales KPI Pipeline | 🟢 PRIO 1 | Q2 2026 | Globale Umsatzübersicht in Echtzeit |
| **WF2** | Finance Consolidation | 🟢 PRIO 1 | Q2 2026 | 3 Wochen → 3 Tage Monatsabschluss |
| **WF3** | CRM Sales Pipeline | 🔵 PRIO 2 | Q3 2026 | Cross-Selling über Subsidiaries |
| **WF4** | Anomaly Detection & Alerts | 🔮 FUTURE | Q4 2026 | Automatische KPI-Abweichungserkennung |

---

## 5. Implementation Roadmap

### 4 Arbeitspakete (Machbarkeitsstudie)

| AP | Name | Dauer | Owner | Status |
|----|------|-------|-------|--------|
| **AP1** | Initialisierung & Scoping | KW14–KW16 | B. Weinstein | In Arbeit |
| **AP2** | IST-Aufnahme & Interviews | KW16–KW20 | H. Turhal | Geplant |
| **AP3** | Zielbild & Architektur | KW20–KW24 | B. Weinstein | Geplant |
| **AP4** | Bewertung & Empfehlung | KW24–KW26 | Team | Geplant |

### Phase Gates
1. ✅ **Scope Sign-Off** — Umfang abgestimmt
2. ⏳ **IST-Bericht** — IST-Analyse abgeschlossen
3. ⬜ **Go/No-Go Decision** — Faktenbasierte Entscheidung

### Budget
- **Total:** CHF 180'000
- **Verbraucht:** CHF 42'000 (23%)
- **Status:** 🟢 On Budget

---

## 6. Sales Pitch

### ⏱️ 5-Minuten Pitch — Struktur

#### Erste 2.5 Min: KOSTEN + RISIKO

**Einstieg (30 Sek):**
> *"Katadyn hat 7 Tochtergesellschaften, 6 verschiedene ERP-Systeme, und niemand kann heute sagen: Wie viel Umsatz machen wir global mit Wasserfiltern — in Echtzeit."*

**Kosteneffizienz (60 Sek):**

| Heute (IST) | Morgen (SOLL) | Ersparnis |
|-------------|--------------|-----------|
| 5 FTE manuelles Reporting | Automatisch via Azure Fabric → Power BI | **~CHF 400K/Jahr** |
| 3 Wochen Monatsabschluss | 3 Tage automatisiert | **80% schneller** |
| Doppelte Lizenzen (6 ERPs) | Harmonisiert | **~CHF 150K/Jahr** |

> *"Jede Stunde, die ein Controller mit Copy-Paste verbringt, ist eine Stunde, in der er nicht analysiert."*

**Risiko senken (60 Sek):**

| Risiko heute | Lösung | Impact |
|-------------|--------|--------|
| Fehlentscheidungen auf veralteten Excel-Daten | Echtzeit-Daten | CEO entscheidet auf Basis von gestern |
| Keine Anomaly Detection | Automatische Alerts | Reaktionszeit: 3 Wochen → 1 Stunde |
| DSGVO-Risiko in 6 Systemen | Zentrales Governance Framework | Compliance nachweisbar |
| Personenabhängigkeit (1-2 Controller) | Automatisierter Prozess | Bus-Faktor eliminiert |

> *"Wenn Ihr bester Controller kündigt, steht die Finanzkonsolidierung still. Mit der Platform nicht."*

#### Zweite 2.5 Min: UMSATZ + WETTBEWERB

**Umsatz steigern (60 Sek):**

| Use Case | Impact |
|----------|--------|
| Cross-Selling über Subsidiaries | **+5-10% Umsatz** |
| Demand Forecasting via Azure ML | **-20% Overstock** |
| Globale Sales Pipeline | **Bessere Forecasts** |

> *"Man kann keinen Umsatz steigern, den man nicht messen kann."*

**Abschluss (30 Sek):**
> *"Wir empfehlen die Vorstudie in 4 Arbeitspaketen. Am Ende steht eine Go/No-Go-Entscheidung — faktenbasiert, kein Bauchgefühl. Starten wir?"*

### 🛡️ Einwandbehandlung

| Einwand | Antwort |
|---------|---------|
| "Zu teuer" | "Die jetzige Lösung kostet CHF 550K/Jahr — amortisiert sich in 8 Monaten" |
| "Wir haben schon Power BI" | "Power BI ohne saubere Datenbasis zeigt falsche Zahlen. Wir bauen die Basis." |
| "Können wir intern" | "Können Sie — aber conactive hat das bei 12 Kunden gemacht. 3 Monate statt 12." |
| "DSGVO?" | "Zentrales Governance Framework: ISO 27001, Audit Trail, rollenbasierter Zugang." |

---

## 7. Use Case: Produktionsoptimierung (Aluminium-Kapseln)

### SAP S/4HANA Public Cloud Integration

```
CONACTIVE PM ←→ n8n Workflows ←→ SAP Public Cloud
                                   • PP (Produktionsplanung)
                                   • QM (Qualität)
                                   • PM (Instandhaltung)
                                   • CO (Controlling)
```

### KPIs für Produktionsoptimierung

| KPI | Ziel | Formel | Quelle |
|-----|------|--------|--------|
| **OEE** | > 85% | Verfügbarkeit × Leistung × Qualität | PP + QM |
| **Ausschussrate** | < 2% | Ausschuss / Total | QM |
| **Rüstzeit** | < 30 Min | Zeit pro Wechsel | PP/Routing |
| **Stillstandszeit** | < 5% | Stillstand / Plan | PM |
| **Durchlaufzeit** | -20% | Ende - Start | PP |

### Produktionslinien

| Linie | Produkt | Kapazität | OEE | Engpass |
|-------|---------|-----------|-----|---------|
| L1 | Kaffee-Kapseln 50mm | 100'000/h | 82% | Verschliessung |
| L2 | Kaffee-Kapseln 37mm | 80'000/h | 78% | Tiefziehen |
| L3 | Pharma-Kapseln | 50'000/h | 91% | — |
| L4 | Kosmetik-Kapseln | 60'000/h | 75% | Bedruckung |

### ROI-Berechnung

| Verbesserung | CHF/Jahr |
|--------------|----------|
| OEE +5% (+2.5 Mio Kapseln/Monat) | **CHF 600'000** |
| Ausschuss -1% | **CHF 40'000** |
| Rüstzeit -20% (+100h Produktion) | **CHF 180'000** |
| Stillstand -30% | **CHF 150'000** |
| **TOTAL** | **CHF 970'000/Jahr** |

Break-Even: **< 2 Monate** (Setup CHF 80'000, ROI 12x)

---

## 8. PM Steuerung via CognativePM

### Was CognativePM liefert

| PM-Funktion | Was es zeigt |
|-------------|-------------|
| **Gantt / Timeline** | KW14–KW26, alle 4 APs mit Fortschritt |
| **Phase Gates** | Scope Sign-Off ✅, IST-Bericht, Go/No-Go |
| **Risiko-Radar** | 5 offene Risiken (Interview-Termine, Datenqualität, etc.) |
| **Budget-Tracking** | 42K / 180K verbraucht bei 20% Fortschritt |
| **Owner-Zuordnung** | B. Weinstein (AP1/AP3), H. Turhal (AP2) |
| **Compliance** | DSGVO, ISO 27001, Data Governance, ITIL (16 Items) |
| **AI Next Best Actions** | Priorisierte Empfehlungen basierend auf Projektdaten |
| **Status-Ampel** | 🟢 ON TRACK · 🔵 IN PROGRESS · 🔴 AT RISK · ⚪ NOT STARTED |

### Live Features (24. April gebaut)
- Dashboard KPIs aus PostgreSQL (Budget, Risks, Milestones, Compliance)
- AI "Next Best Actions" Panel mit P1-P4 Priorisierung
- Compliance Onboarding-Nudge bei 0%
- Chat mit echtem Katadyn DB-Kontext

---

## 9. Visuelle Assets

> **Speicherort:** `/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/`
>
> Um die Bilder ins Projekt zu kopieren:
> ```bash
> mkdir -p docs/assets/katadyn
> cp /Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_*.png docs/assets/katadyn/
> ```

### A. Data Lake Architecture — Bronze/Silver/Gold
![Data Lake Architecture](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_datalake_architecture_1776959791282.png)

### B. Data Lake Architecture V2
![Data Lake V2](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_datalake_v2_1776960438111.png)

### C. Intelligent Data Platform — Orbital Architecture
![Orbital Architecture](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_platform_v4_1776961027239.png)

### D. Portfolio Matrix — 7 Subsidiaries × 6 Kategorien
![Portfolio Matrix](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_portfolio_matrix_1776959751948.png)

### E. IST vs SOLL — ERP Harmonization
![IST vs SOLL](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_ist_soll_clean_1776962760859.png)

### F. Core Business Workflows (WF1–WF4)
![Business Workflows](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_workflows_1776961303975.png)

### G. Implementation Roadmap — Business Domains
![Implementation Roadmap](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_implementation_roadmap_1776959832463.png)

### H. Sales Pitch — Warum jetzt?
![Sales Pitch](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_pitch_deutsch_1776961585875.png)

### I. PM Steuerungscockpit
![PM Cockpit](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_pm_cockpit_1776962516873.png)

### J. Kreative Architektur-Visualisierung
![Creative Architecture](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_architecture_creative_1776960784667.png)

### K. Portfolio IST/SOLL Detail
![Portfolio IST/SOLL](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_portfolio_ist_soll_1776960164029.png)

### L. Sales Pitch Visual
![Sales Pitch Visual](/Users/gaip/.gemini/antigravity/brain/17533448-a12f-435f-82ab-ccd9e5424130/katadyn_sales_pitch_1776961531617.png)

---

## 10. Development & Deployment

### Lokale Entwicklung auf alternativem Port
Um die Anwendung auf einem anderen Port (z.B. 3000) zu starten und Port-Konflikte zu vermeiden:

```bash
npm run dev -- --port 3000
```
