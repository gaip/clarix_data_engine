# Implementation Plan: Cognative Nexus (Data Platform)

## 1. Vision & Objectives
To build a fully functional, local prototype of **Cognative Nexus** (the Conactive Integration & Data Engine). This platform sits alongside the CognativePM tool to provide a complete "Project + Data" ecosystem. The engine will be demonstrated using **Katadyn Group** as the primary client use case, simulating the ingestion, processing, and visualization of data across their 7 subsidiaries and 6 ERP systems.

## 2. Technical Stack (Local Environment)
- **Frontend Core**: Vite 5 + React + TypeScript (for a robust, high-performance UI).
- **Styling**: Vanilla CSS (Tailwind if explicitly requested later), focusing on modern, premium aesthetics (glassmorphism, dynamic animations) to represent a state-of-the-art "Command Center".
- **Data Engine**: Local JavaScript/TypeScript logic simulating the Azure Fabric layers (Bronze, Silver, Gold).
- **Mock Infrastructure**: Local JSON datasets acting as the source systems (Dynamics BC, Abacus, Navision).

## 3. Implementation Phases

### Phase 1: Foundation & "Bronze" Layer Simulation
- [x] Scaffold the foundational React application (handling the Node 18 compatibility with Vite 5 or Vanilla if necessary).
- [x] Establish the premium UI shell (Sidebar, Topbar, Main Stage).
- [x] Create mock JSON data representing the messy "IST-Zustand" (raw data from the 7 subsidiaries across different schemas).

### Phase 2: The "HEART" & Data Quality (Silver/Gold)
- [x] Implement the **MDM (Master Data Management)** logic: A module that takes the raw JSON data and creates "Golden Records".
- [x] Implement the **Data Quality Engine**: Logic to deduplicate and standardize the mock records.
- [x] Visualize the Data Pipeline: A UI component showing data flowing from Sources -> Bronze -> Silver -> Gold.

### Phase 3: Core Business Workflows (Dashboards)
- [x] **WF1 (Sales KPI Pipeline)**: Build a real-time dashboard aggregating the simulated "Gold" data to show global revenue across all subsidiaries.
- [x] **WF2 (Finance Consolidation)**: Build a view demonstrating the time saved by showing harmonized financial data.

### Phase 4: PM Steuerungscockpit Integration
- [x] Integrate a "Command Center" view based on CognativePM principles (Gantt, Risks, Budget, Phase Gates) to manage the overarching "Machbarkeitsstudie".

## 4. Next Steps
1. Commit all completed local prototype code to GitHub.
2. Configure Azure Static Web Apps for cloud deployment.
3. Align the deployed engine with the wider `NEXUS_PLATFORM_PLAN.md` strategy.

---

## 5. Development Guidelines

### React Best Practices
- **Strict Rules of Hooks:** Never use React Hooks (e.g., `useMemo`, `useState`, `useEffect`) inside conditional statements or nested JSX blocks. They must always be declared at the top level of the functional component to ensure consistent rendering order and prevent runtime crashes.
