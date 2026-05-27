from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from connectors.sap_connector import SAPConnector
from routers.data_engine_router import router as data_engine_router

app = FastAPI(title="Nexus Data Engine API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(data_engine_router)

sap_client = SAPConnector()


@app.get("/")
def read_root():
    return {"status": "Nexus Data Engine API is running", "version": "1.0.0"}


@app.get("/api/sap/status")
def get_sap_status():
    return sap_client.check_connection()


@app.get("/api/sap/sync")
def trigger_sap_sync():
    return sap_client.trigger_sync()
