# Platform Business Model — Project Handoff

> Working notes and build log for the interactive platform-architecture deck.
> Generated to continue development in an IDE.

**Stack:** vanilla HTML + CSS + D3 v7 (force simulation). No build step, no framework, no browser storage. Fonts: Fraunces + Hanken Grotesk (Google Fonts). D3 from cdnjs.

**Primary artifact:** `platform-architecture-deck.html` — single self-contained page, 5 tabbed layers.
**Secondary artifact:** `platform-network-effect.html` — standalone version of layer 1 only.

---

## Timeline of what we did

1. **Analyzed three source slides** (PowerPoint screenshots): an Azure data-platform variant comparison, a hospitality "Zielarchitektur" capability map, and a platform-business-model network-effect diagram.
2. **Built the network-effect mesh** — interactive D3 force graph where each supplier/consumer drags in its own sub-network; live metrics for participants, potential links, and Metcalfe value (n²).
3. **Built the platform-decision tool** — weighted-scoring widget over 3 Azure variants and 6 criteria; recommendation shifts live with the sliders.
4. **Built the architecture explorer** — the Zielarchitektur reorganised into layers around the central data hub; click a domain to see its read/write contracts with the hub.
5. **Recreated the network mesh as a standalone HTML file** (`platform-network-effect.html`).
6. **Combined all three into one tabbed page** (`platform-architecture-deck.html`) under a single design system.
7. **Added Layer 4 — Economics**: a marketplace finance model (participants → liquidity → GMV → take rate → revenue/ARR).
8. **Added Layer 5 — Global identity**: the single-account pipeline (Channels → CIAM/SSO → identity resolution → golden record → regional data & consent).
9. **Added a Finance + Versicherungen (insurance) band** to the architecture layer as embedded-finance attach domains.

---

## The conceptual model — five layers

The whole deck frames one platform decision seen at five depths:

| # | Layer | Question it answers | Form |
|---|-------|--------------------|------|
| 1 | Network effect | How does it create value? | Interactive force graph |
| 2 | Target architecture | How is value delivered? | Clickable capability map + data hub |
| 3 | Platform decision | What do we build it on? | Weighted scoring tool |
| 4 | Economics | How does it make money? | Live marketplace P&L |
| 5 | Global identity | What ties it together? | 5-step pipeline + flywheel note |

The connective thesis: the **Datendrehscheibe (data hub)** is the hinge. Layer 2 says *what* must integrate; Layer 3 says *which Azure stack* builds the hub; Layer 5's golden record is *what makes the same customer recognisable everywhere*, which is what lets the Layer 1 network effect compound across brands and the Layer 4 economics work.

---

## Layer 1 — Network effect

- Force-directed graph: a central `Platform` node (fixed at centre), plus supplier nodes (orange, left) and consumer nodes (teal, right), each with 4–7 satellite nodes representing its own network.
- Metrics: `participants = suppliers + consumers`; `potential links = n(n-1)/2`; `network value = n²` (Metcalfe).
- **Takeaway:** value scales quadratically → cold-start problem to start, near-unassailable once tipped.
- Force params worth knowing if you tune it: link distance 180 (platform spokes) / 42 (satellite) / 26 (weak inter-satellite); charge -300 platform / -70 nodes; x-force pulls suppliers to 0.24·W and consumers to 0.76·W.

## Layer 2 — Target architecture (hospitality group)

Organised in bands around the hub. Each box is clickable; the panel shows its hub contracts.

**Core systems:** Kern-ERP, Kern-CRM, Collaboration.
**Data & integration hub (Datendrehscheibe):** Data Services, Daten-Konsolidierung, Daten-Produkte, Master Data Mgmt, Planning & Forecast, AI & ML.
**Operational domains:** Hotellerie (PMS), Gastro (GMS), Event-Mgmt, Kita-Admin.
**Financial services & insurance (added):** Finance, Versicherungen.
**Channels in & commerce out:** Channels in, Commerce & POS.

### Data-hub contracts (reads from / writes to the hub)

| Domain | Reads from hub | Writes to hub |
|--------|----------------|---------------|
| Kern-ERP | Sales & purchasing volumes from every domain | Item/price/vendor master, GL postings |
| Kern-CRM | Guest & touchpoint events (PMS, POS, channels) | Customer master, segments, campaigns |
| Collaboration | Workflow triggers from domains | Task status, project outputs |
| Hotellerie (PMS) | Articles & prices, room availability | Reservations, guest master, occupancy, revenue |
| Gastro (GMS) | Materials & stock, vendor data | Sales, purchasing needs, recipe costs |
| Event-Mgmt | Offers & prices, location availability | Event plans, bookings, customer master |
| Kita-Admin | Offers & prices | Placements, customer master, attendance |
| **Finance** | Customer identity & transaction history | Payment events, balances, credit decisions |
| **Versicherungen** | Booking & customer data, risk signals | Policies, premiums, claims status |
| Channels in | Live availability, prices | Bookings, orders, payment events |
| Commerce & POS | Article & price data, customer identity | Transactions, cart, reconciliation |

> **Note on Finance & Versicherungen:** modelled as *customer-facing embedded finance* (products sold to guests: payments/wallet, BNPL, travel/cancellation & event insurance, claims). If the intended sense is internal treasury / the company's own policies, relabel the capabilities. These attach plays depend on the Layer 5 golden record (can't underwrite/finance an unidentifiable customer) and would add revenue lines to Layer 4.

## Layer 3 — Platform decision (Azure)

Three variants scored 0–5 on six criteria (ops simplicity, data-eng/ML power, real-time/streaming, cost control, time-to-value, roadmap safety):

| Variant | ops | power | rt | cost | ttv | road |
|---------|----|------|----|----|----|-----|
| Microsoft Fabric | 5 | 3 | 4 | 2 | 5 | 5 |
| Databricks + Synapse | 2 | 5 | 4 | 3 | 2 | 3 |
| Classic Azure-native | 1 | 3 | 5 | 5 | 1 | 2 |

Score = Σ(weightᵢ · scoreᵢ) / Σ(weightᵢ · 5), shown as a percentage; highest wins.

**Recommendation rationale:** For a Microsoft-estate, multi-domain operational business needing a consolidation hub more than heavy ML, **Fabric is the front-runner**; Databricks if there's a real advanced-analytics/ML or multi-cloud mandate. **Synapse roadmap caveat:** Synapse is not deprecated wholesale, but Microsoft directs new investment to Fabric (Synapse gets maintenance/security only); some components are already retiring. For a greenfield 2026 build, starting on Synapse is a roadmap liability — which is why both Synapse-based variants take a roadmap-safety hit. *(Verify current Microsoft guidance before quoting in a real deliverable.)*

## Layer 4 — Economics

Marketplace P&L driven by:

```
liquidity = clamp(S / (S + C/250), 0.25, 0.98)
GMV/month = consumers × orders_per_consumer × avg_order × liquidity
revenue/month = GMV × take_rate
ARR = revenue × 12
```

Three readings: (1) starving suppliers collapses liquidity → GMV — the cold-start problem in money; (2) take rate is a tension — each point you take is a point suppliers don't get, and too high → defection; (3) once liquidity is high, added consumers flow almost entirely to revenue — operating leverage → valuation multiples. Defaults are CHF/hospitality placeholders; swap in real figures.

## Layer 5 — Global identity (one account, worldwide)

Pipeline: **Channels → CIAM/SSO (one credential, OIDC/OAuth2, MFA) → Identity resolution (deterministic on email/phone, probabilistic on name+address) → Golden record (one global customer ID, re-published) → Regional data & consent (PII per region, consent per jurisdiction).**

Key principle: the global customer ID is a **non-personal key**; personal data lives in **per-region stores** (EU, CH, …) with per-jurisdiction consent — reconciling "one account worldwide" with GDPR and Swiss FADP. Steps 3–4 live in the hub's Master Data Mgmt; steps 1–2 are the User-Mgmt & IAM box. This is the wiring that lets a hotel guest become a known consumer for gastro/events/web-shops automatically — the cross-brand network effect.

---

## Next steps / TODO (pick up in IDE)

- [ ] Replace Economics placeholder numbers with the real business case (participant counts, AOV, take rate).
- [ ] Decide Finance/Versicherungen sense (customer-facing vs internal) and relabel if needed.
- [ ] Wire Finance + Versicherungen revenue lines into the Layer 4 model.
- [ ] Confirm the Layer 2 hub contracts against the actual integration design (currently reconstructed from the slides).
- [ ] Re-verify the Synapse-vs-Fabric roadmap statements against current Microsoft docs before any external use.
- [ ] Optional: add the recursive "platform-within-a-bigger-network" inset to Layer 1.
- [ ] Optional: export static SVG/PNG of each tab for embedding in the actual PowerPoint (interactive HTML won't embed in a slide).
- [ ] Optional: split the single HTML into separate JS modules if it grows.

## File map

```
platform-architecture-deck.html   # main 5-layer tabbed deck
platform-network-effect.html      # standalone layer-1 mesh
PLATFORM-PROJECT.md               # this handoff doc
PLATFORM-CONCEPT.md               # merged concept of architecture variants and business layers
```
