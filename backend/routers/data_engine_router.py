"""
Nexus Data Engine — Backend Router
Phases 1–6: Sources · Pipelines · Catalog · Quality · Export
"""
from __future__ import annotations

import time
import random
from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

router = APIRouter(prefix="/api/data", tags=["Data Engine"])

# ─── In-memory simulated state ────────────────────────────────────────────────

SOURCES: list[dict[str, Any]] = [
    {"id": "sap-s4",       "name": "SAP S/4HANA",            "type": "ERP",     "icon": "🏭", "status": "connected",      "last_sync": "2026-05-02T08:14:00Z", "rows_synced": 14500, "latency_ms": 42},
    {"id": "dynamics-bc",  "name": "Dynamics BC",             "type": "ERP",     "icon": "🔵", "status": "connected",      "last_sync": "2026-05-02T07:55:00Z", "rows_synced": 9200,  "latency_ms": 68},
    {"id": "navision",     "name": "Navision 2015/2016",      "type": "ERP",     "icon": "📦", "status": "warning",        "last_sync": "2026-05-01T22:00:00Z", "rows_synced": 4100,  "latency_ms": 210},
    {"id": "abacus",       "name": "Abacus (Optimus)",        "type": "ERP",     "icon": "🧮", "status": "connected",      "last_sync": "2026-05-02T06:30:00Z", "rows_synced": 2800,  "latency_ms": 91},
    {"id": "gestimum",     "name": "Gestimum (SteriPEN)",     "type": "ERP",     "icon": "🇫🇷", "status": "error",          "last_sync": "2026-04-30T14:00:00Z", "rows_synced": 0,     "latency_ms": None},
    {"id": "jira",         "name": "Jira (Atlassian)",        "type": "Project", "icon": "🎯", "status": "connected",      "last_sync": "2026-05-02T09:00:00Z", "rows_synced": 340,   "latency_ms": 55},
    {"id": "azure-devops", "name": "Azure DevOps",            "type": "DevOps",  "icon": "☁️", "status": "connected",      "last_sync": "2026-05-02T08:50:00Z", "rows_synced": 120,   "latency_ms": 38},
    {"id": "github",       "name": "GitHub",                  "type": "SCM",     "icon": "🐙", "status": "connected",      "last_sync": "2026-05-02T09:10:00Z", "rows_synced": 890,   "latency_ms": 44},
    {"id": "gcp",          "name": "Google Cloud Platform",   "type": "Cloud",   "icon": "🟡", "status": "not_configured", "last_sync": None,                   "rows_synced": 0,     "latency_ms": None},
]

PIPELINES: list[dict[str, Any]] = [
    {"id": "pl-001", "name": "SAP → Gold: Sales KPI",                      "source_id": "sap-s4",       "destination": "Gold Layer (Azure SQL)",  "schedule": "0 6 * * *",    "status": "idle",    "last_run": "2026-05-02T06:00:00Z", "duration_s": 142, "rows": 14500},
    {"id": "pl-002", "name": "Dynamics BC → Silver: Customer MDM",         "source_id": "dynamics-bc",  "destination": "Silver Layer (Azure DL)", "schedule": "0 */4 * * *",  "status": "running", "last_run": "2026-05-02T08:00:00Z", "duration_s": None, "rows": None},
    {"id": "pl-003", "name": "Finance Consolidation (All ERPs → Gold)",    "source_id": "multi",        "destination": "Gold Layer (Azure SQL)",  "schedule": "0 23 * * 0",   "status": "idle",    "last_run": "2026-04-27T23:00:00Z", "duration_s": 891, "rows": 31200},
    {"id": "pl-004", "name": "Gestimum → Bronze (Raw Ingest)",             "source_id": "gestimum",     "destination": "Bronze Layer (ADLS)",     "schedule": "0 2 * * *",    "status": "failed",  "last_run": "2026-04-30T02:00:00Z", "duration_s": 12,  "rows": 0},
    {"id": "pl-005", "name": "GitHub → Data Catalog (Lineage)",            "source_id": "github",       "destination": "Catalog (Metadata)",      "schedule": "0 10 * * 1-5", "status": "idle",    "last_run": "2026-05-02T10:00:00Z", "duration_s": 18,  "rows": 890},
]

CATALOG: list[dict[str, Any]] = [
    {"id": "ds-001", "source_id": "sap-s4",      "source_name": "SAP S/4HANA",  "name": "SAP_SALES_ORDERS",      "layer": "Bronze", "row_count": 14500, "column_count": 24, "last_seen": "2026-05-02T08:14:00Z",
     "columns": [{"name": "ORDER_ID", "type": "VARCHAR"}, {"name": "CUSTOMER_ID", "type": "VARCHAR"}, {"name": "AMOUNT", "type": "DECIMAL"}, {"name": "CURRENCY", "type": "CHAR(3)"}, {"name": "ORDER_DATE", "type": "DATE"}, {"name": "DELIVERY_DATE", "type": "DATE"}, {"name": "PLANT", "type": "VARCHAR"}, {"name": "SALES_ORG", "type": "VARCHAR"}]},
    {"id": "ds-002", "source_id": "dynamics-bc", "source_name": "Dynamics BC",  "name": "BC_CUSTOMER_MASTER",    "layer": "Silver", "row_count": 9200,  "column_count": 18, "last_seen": "2026-05-02T07:55:00Z",
     "columns": [{"name": "CUSTOMER_NO", "type": "VARCHAR"}, {"name": "COMPANY_NAME", "type": "NVARCHAR"}, {"name": "COUNTRY", "type": "CHAR(2)"}, {"name": "REVENUE_YTD", "type": "DECIMAL"}, {"name": "CURRENCY", "type": "CHAR(3)"}, {"name": "CREATED_AT", "type": "TIMESTAMP"}]},
    {"id": "ds-003", "source_id": "sap-s4",      "source_name": "SAP S/4HANA",  "name": "GOLDEN_CUSTOMER_RECORD","layer": "Gold",   "row_count": 42891, "column_count": 32, "last_seen": "2026-05-02T08:20:00Z",
     "columns": [{"name": "ENTITY_ID", "type": "VARCHAR"}, {"name": "COMPANY_NAME", "type": "NVARCHAR"}, {"name": "TOTAL_REVENUE_CHF", "type": "DECIMAL"}, {"name": "CONFIDENCE_SCORE", "type": "FLOAT"}, {"name": "SOURCE_SYSTEMS", "type": "JSON"}, {"name": "LAST_UPDATED", "type": "TIMESTAMP"}]},
    {"id": "ds-004", "source_id": "navision",     "source_name": "Navision",      "name": "NAV_INVENTORY",         "layer": "Bronze", "row_count": 4100,  "column_count": 12, "last_seen": "2026-05-01T22:00:00Z",
     "columns": [{"name": "ITEM_NO", "type": "VARCHAR"}, {"name": "QUANTITY", "type": "INTEGER"}, {"name": "LOCATION", "type": "VARCHAR"}, {"name": "UNIT_COST", "type": "DECIMAL"}]},
    {"id": "ds-005", "source_id": "gestimum",     "source_name": "Gestimum",      "name": "GS_PROCUREMENT",        "layer": "Bronze", "row_count": 0,     "column_count": 9,  "last_seen": "2026-04-30T14:00:00Z",
     "columns": [{"name": "NUM_FOURNISSEUR", "type": "VARCHAR"}, {"name": "MONTANT", "type": "DECIMAL"}, {"name": "DEVISE", "type": "CHAR(3)"}, {"name": "DATE_FACTURE", "type": "DATE"}]},
    {"id": "ds-006", "source_id": "jira",         "source_name": "Jira",          "name": "JIRA_ISSUES",           "layer": "Silver", "row_count": 340,   "column_count": 15, "last_seen": "2026-05-02T09:00:00Z",
     "columns": [{"name": "ISSUE_KEY", "type": "VARCHAR"}, {"name": "SUMMARY", "type": "TEXT"}, {"name": "STATUS", "type": "VARCHAR"}, {"name": "ASSIGNEE", "type": "VARCHAR"}, {"name": "PRIORITY", "type": "VARCHAR"}, {"name": "CREATED", "type": "TIMESTAMP"}]},
]

QUALITY_SCORES: list[dict[str, Any]] = [
    {"dataset_id": "ds-001", "dataset_name": "SAP_SALES_ORDERS",      "score": 87, "completeness": 92, "freshness": 98, "uniqueness": 89, "type_conformity": 95, "computed_at": "2026-05-02T08:15:00Z", "issues": 3},
    {"dataset_id": "ds-002", "dataset_name": "BC_CUSTOMER_MASTER",    "score": 94, "completeness": 97, "freshness": 96, "uniqueness": 91, "type_conformity": 99, "computed_at": "2026-05-02T07:56:00Z", "issues": 1},
    {"dataset_id": "ds-003", "dataset_name": "GOLDEN_CUSTOMER_RECORD","score": 98, "completeness": 99, "freshness": 97, "uniqueness": 99, "type_conformity": 99, "computed_at": "2026-05-02T08:21:00Z", "issues": 0},
    {"dataset_id": "ds-004", "dataset_name": "NAV_INVENTORY",         "score": 71, "completeness": 78, "freshness": 62, "uniqueness": 85, "type_conformity": 88, "computed_at": "2026-05-01T22:01:00Z", "issues": 8},
    {"dataset_id": "ds-005", "dataset_name": "GS_PROCUREMENT",        "score": 12, "completeness": 0,  "freshness": 5,  "uniqueness": 0,  "type_conformity": 40, "computed_at": "2026-04-30T14:01:00Z", "issues": 24},
    {"dataset_id": "ds-006", "dataset_name": "JIRA_ISSUES",           "score": 88, "completeness": 90, "freshness": 99, "uniqueness": 95, "type_conformity": 92, "computed_at": "2026-05-02T09:01:00Z", "issues": 2},
]

# Pipeline logs store (in-memory)
_pipeline_logs: dict[str, list[str]] = {}


# ─── Pydantic models ──────────────────────────────────────────────────────────

class PipelineCreate(BaseModel):
    name: str
    source_id: str
    destination: str
    schedule: str = ""


# ─── Phase 2 — Sources ────────────────────────────────────────────────────────

@router.get("/sources")
def list_sources() -> dict[str, Any]:
    return {"sources": SOURCES, "total": len(SOURCES)}


@router.get("/sources/{source_id}/status")
def get_source_status(source_id: str) -> dict[str, Any]:
    src = next((s for s in SOURCES if s["id"] == source_id), None)
    if not src:
        raise HTTPException(status_code=404, detail="Source not found")
    return {
        "id":          src["id"],
        "name":        src["name"],
        "status":      src["status"],
        "latency_ms":  src["latency_ms"],
        "last_sync":   src["last_sync"],
        "rows_synced": src["rows_synced"],
    }


@router.post("/sources/{source_id}/sync")
def trigger_sync(source_id: str, background_tasks: BackgroundTasks) -> dict[str, Any]:
    src = next((s for s in SOURCES if s["id"] == source_id), None)
    if not src:
        raise HTTPException(status_code=404, detail="Source not found")
    # Simulate a successful sync kick-off
    background_tasks.add_task(_simulate_sync, src)
    return {
        "status":       "sync_started",
        "source_id":    source_id,
        "target_layer": "Bronze",
        "message":      f"Sync triggered for {src['name']}",
    }


def _simulate_sync(src: dict[str, Any]) -> None:
    time.sleep(0.5)
    src["status"] = "connected"
    src["last_sync"] = "2026-05-02T09:30:00Z"
    src["rows_synced"] = src["rows_synced"] + random.randint(100, 500)


# ─── Phase 3 — Pipelines ─────────────────────────────────────────────────────

@router.get("/pipelines")
def list_pipelines() -> dict[str, Any]:
    return {"pipelines": PIPELINES, "total": len(PIPELINES)}


@router.post("/pipelines")
def create_pipeline(pipeline: PipelineCreate) -> dict[str, Any]:
    new_id = f"pl-{len(PIPELINES) + 1:03d}"
    new_pl: dict[str, Any] = {
        "id":          new_id,
        "name":        pipeline.name,
        "source_id":   pipeline.source_id,
        "destination": pipeline.destination,
        "schedule":    pipeline.schedule,
        "status":      "idle",
        "last_run":    None,
        "duration_s":  None,
        "rows":        None,
    }
    PIPELINES.append(new_pl)
    return new_pl


@router.post("/pipelines/{pipeline_id}/run")
def run_pipeline(pipeline_id: str) -> dict[str, Any]:
    pl = next((p for p in PIPELINES if p["id"] == pipeline_id), None)
    if not pl:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    pl["status"] = "running"
    _pipeline_logs[pipeline_id] = [
        "[2026-05-02 09:30:00] INFO  Pipeline started",
        f"[2026-05-02 09:30:00] INFO  Connecting to source: {pl['source_id']}",
        "[2026-05-02 09:30:01] INFO  Extracting data from Bronze layer…",
        "[2026-05-02 09:30:05] INFO  Applying quality rules (dedup, FX normalization)…",
        "[2026-05-02 09:30:10] INFO  Writing to destination…",
        "[2026-05-02 09:30:12] SUCCESS Pipeline completed — 14,500 rows processed",
    ]
    pl["status"] = "idle"
    pl["last_run"] = "2026-05-02T09:30:12Z"
    pl["rows"] = 14500
    pl["duration_s"] = random.randint(60, 300)
    return {"status": "completed", "pipeline_id": pipeline_id, "rows": pl["rows"]}


@router.get("/pipelines/{pipeline_id}/logs")
def get_pipeline_logs(pipeline_id: str) -> dict[str, Any]:
    logs = _pipeline_logs.get(pipeline_id, ["[INFO] No recent run logs available."])
    return {"pipeline_id": pipeline_id, "logs": logs}


# ─── Phase 4 — Data Catalog ───────────────────────────────────────────────────

@router.get("/catalog")
def list_catalog() -> dict[str, Any]:
    summary = [{k: v for k, v in ds.items() if k != "columns"} for ds in CATALOG]
    return {"datasets": summary, "total": len(CATALOG)}


@router.get("/catalog/{dataset_id}")
def get_dataset(dataset_id: str) -> dict[str, Any]:
    ds = next((d for d in CATALOG if d["id"] == dataset_id), None)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return ds


@router.get("/catalog/{dataset_id}/lineage")
def get_lineage(dataset_id: str) -> dict[str, Any]:
    ds = next((d for d in CATALOG if d["id"] == dataset_id), None)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    downstream = (
        [{"id": "powerbi", "name": "Power BI Report", "type": "consumer"},
         {"id": "azure-sql", "name": "Azure SQL Gold", "type": "store"}]
        if ds["layer"] == "Gold" else []
    )
    return {
        "dataset_id": dataset_id,
        "upstream":   [{"id": ds["source_id"], "name": ds["source_name"], "type": "source"}],
        "downstream": downstream,
    }


# ─── Phase 5 — Quality Scoring ───────────────────────────────────────────────

@router.get("/quality")
def list_quality() -> dict[str, Any]:
    avg = sum(q["score"] for q in QUALITY_SCORES) // len(QUALITY_SCORES)
    return {"overall_score": avg, "scores": QUALITY_SCORES, "total": len(QUALITY_SCORES)}


@router.get("/quality/{dataset_id}")
def get_quality(dataset_id: str) -> dict[str, Any]:
    q = next((s for s in QUALITY_SCORES if s["dataset_id"] == dataset_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Quality score not found")
    return q


# ─── Phase 6 — Export ────────────────────────────────────────────────────────

@router.get("/export/powerbi/{dataset_id}")
def export_powerbi(dataset_id: str) -> dict[str, Any]:
    ds = next((d for d in CATALOG if d["id"] == dataset_id), None)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {
        "odata.metadata": f"https://api.nexus.conactive.ch/data/v1/{dataset_id}/$metadata",
        "value": [{"sample": True, "dataset": ds["name"], "rows": ds["row_count"]}],
    }


@router.get("/export/grafana/{dataset_id}")
def export_grafana(dataset_id: str) -> list[dict[str, Any]]:
    ds = next((d for d in CATALOG if d["id"] == dataset_id), None)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return [{"target": ds["name"], "datapoints": [[ds["row_count"], int(time.time() * 1000)]]}]


@router.get("/export/csv/{dataset_id}")
def export_csv(dataset_id: str) -> StreamingResponse:
    ds = next((d for d in CATALOG if d["id"] == dataset_id), None)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    cols = ds.get("columns", [])
    header = ",".join(c["name"] for c in cols)
    sample_row = ",".join(f"sample_{c['name']}" for c in cols)
    csv_content = f"{header}\n{sample_row}\n"

    def generate():
        yield csv_content

    return StreamingResponse(
        generate(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={ds['name']}.csv"},
    )
