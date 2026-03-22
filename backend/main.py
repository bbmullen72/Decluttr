from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import random
import time

app = FastAPI(
    title="Decluttr API",
    description="Personal data grid intelligence — real-time dark data monitoring across cloud accounts.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---

class BreakdownItem(BaseModel):
    label: str
    value: float
    unit: str


class AccountNode(BaseModel):
    id: str
    name: str
    type: str
    node_id: str
    status: str
    health_score: float
    dark_data_ratio: float
    storage_used: str
    storage_total: str
    storage_percent: float
    growth_rate: float
    redundancy: float
    last_scan: str
    sparkline_data: List[float]
    diagnostic: str
    breakdown: List[BreakdownItem]
    recommendations: List[str]


class GlobalStats(BaseModel):
    total_dark_data: str
    accounts_at_risk: int
    total_accounts: int
    avg_growth_rate: float
    estimated_cost: float
    global_health_score: float
    total_storage_gb: float
    used_storage_gb: float


class DiagnosticRequest(BaseModel):
    account_id: str


class DiagnosticResponse(BaseModel):
    account_id: str
    health_score: float
    dark_data_ratio: float
    diagnostic: str
    timestamp: float


class ConnectSourceRequest(BaseModel):
    source_type: str
    api_key: str


class ConnectSourceResponse(BaseModel):
    source_id: str
    source_type: str
    status: str
    message: str
    timestamp: float


class AnalysisResult(BaseModel):
    source_id: str
    source_type: str
    storage_used: str
    storage_total: str
    dark_data_ratio: float
    health_score: float
    files_scanned: int
    duplicates: int
    recommendations: List[str]
    timestamp: float


# --- Hardcoded data ---

ACCOUNTS: List[dict] = [
    {
        "id": "gmail",
        "name": "Gmail",
        "type": "gmail",
        "node_id": "NODE-001",
        "status": "critical",
        "health_score": 34.0,
        "dark_data_ratio": 67.0,
        "storage_used": "14.2 GB",
        "storage_total": "15 GB",
        "storage_percent": 94.7,
        "growth_rate": 12.3,
        "redundancy": 23.0,
        "last_scan": "2 min ago",
        "sparkline_data": [45, 52, 49, 58, 63, 67, 71],
        "diagnostic": "Dark data ratio surged 12% this month. 47 newsletter threads (2.3 GB) and 156 duplicate attachments are primary culprits. Storage at 94.7% — immediate intervention required.",
        "breakdown": [
            {"label": "Unread emails", "value": 2847, "unit": "items"},
            {"label": "Newsletter threads", "value": 847, "unit": "threads"},
            {"label": "Large attachments >10MB", "value": 234, "unit": "files"},
            {"label": "Duplicate attachments", "value": 156, "unit": "items"},
        ],
        "recommendations": [
            "Bulk unsubscribe from 47 active newsletter threads",
            "Delete 234 large attachments — saves ~8.2 GB",
            "Archive 2,847 unread emails older than 6 months",
        ],
    },
    {
        "id": "drive",
        "name": "Google Drive",
        "type": "drive",
        "node_id": "NODE-002",
        "status": "warning",
        "health_score": 58.0,
        "dark_data_ratio": 41.0,
        "storage_used": "8.7 GB",
        "storage_total": "15 GB",
        "storage_percent": 58.0,
        "growth_rate": 5.1,
        "redundancy": 34.0,
        "last_scan": "5 min ago",
        "sparkline_data": [65, 62, 60, 59, 58, 58, 58],
        "diagnostic": "41% of Drive storage contains unaccessed files older than 90 days. 3 duplicate folder structures detected, consuming 1.2 GB unnecessarily.",
        "breakdown": [
            {"label": "Files unaccessed >90 days", "value": 1243, "unit": "files"},
            {"label": "Duplicate folder structures", "value": 3, "unit": "folders"},
            {"label": "Orphaned shared files", "value": 89, "unit": "files"},
            {"label": "Version history bloat", "value": 2.1, "unit": "GB"},
        ],
        "recommendations": [
            "Archive 1,243 unaccessed files to cold storage",
            "Collapse 3 duplicate folder structures — saves 1.2 GB",
            "Revoke access on 89 orphaned shared files",
        ],
    },
    {
        "id": "dropbox",
        "name": "Dropbox",
        "type": "dropbox",
        "node_id": "NODE-003",
        "status": "healthy",
        "health_score": 82.0,
        "dark_data_ratio": 18.0,
        "storage_used": "3.2 GB",
        "storage_total": "10 GB",
        "storage_percent": 32.0,
        "growth_rate": 1.2,
        "redundancy": 8.0,
        "last_scan": "1 min ago",
        "sparkline_data": [79, 80, 81, 82, 81, 82, 82],
        "diagnostic": "Dropbox is well-maintained with a low dark data ratio of 18%. Minor optimization possible with 23 outdated project folders from 2022.",
        "breakdown": [
            {"label": "Outdated project folders (2022)", "value": 23, "unit": "folders"},
            {"label": "Unresolved sync conflicts", "value": 12, "unit": "files"},
            {"label": "Large media files", "value": 8, "unit": "files"},
            {"label": "Empty directories", "value": 45, "unit": "folders"},
        ],
        "recommendations": [
            "Review 23 project folders from 2022 for archival",
            "Resolve 12 sync conflict duplicates",
            "Move 8 large media files to dedicated media storage",
        ],
    },
    {
        "id": "slack",
        "name": "Slack",
        "type": "slack",
        "node_id": "NODE-004",
        "status": "warning",
        "health_score": 61.0,
        "dark_data_ratio": 52.0,
        "storage_used": "5.8 GB",
        "storage_total": "10 GB",
        "storage_percent": 58.0,
        "growth_rate": 7.8,
        "redundancy": 67.0,
        "last_scan": "3 min ago",
        "sparkline_data": [70, 68, 65, 64, 63, 62, 61],
        "diagnostic": "52% of Slack storage is dark data from 4 archived channels. 67% redundancy detected — most files shared in Slack already exist in Drive or Dropbox.",
        "breakdown": [
            {"label": "Archived channel messages", "value": 15234, "unit": "messages"},
            {"label": "Cross-platform duplicates", "value": 342, "unit": "files"},
            {"label": "Pinned but unaccessed items", "value": 67, "unit": "items"},
            {"label": "Emoji reaction metadata", "value": 0.3, "unit": "GB"},
        ],
        "recommendations": [
            "Export and delete 4 archived channels — saves 2.1 GB",
            "Remove 342 files already synced to Drive/Dropbox",
            "Audit 67 pinned items for continued relevance",
        ],
    },
    {
        "id": "icloud",
        "name": "iCloud",
        "type": "icloud",
        "node_id": "NODE-005",
        "status": "critical",
        "health_score": 29.0,
        "dark_data_ratio": 74.0,
        "storage_used": "49.1 GB",
        "storage_total": "50 GB",
        "storage_percent": 98.2,
        "growth_rate": 18.4,
        "redundancy": 45.0,
        "last_scan": "1 min ago",
        "sparkline_data": [40, 38, 35, 33, 31, 30, 29],
        "diagnostic": "CRITICAL: iCloud at 98.2% capacity with a 74% dark data ratio. 8,432 duplicate photos and 14 GB of backup data for deleted apps are the primary drivers.",
        "breakdown": [
            {"label": "Duplicate photos", "value": 8432, "unit": "photos"},
            {"label": "Backup of deleted apps", "value": 14.2, "unit": "GB"},
            {"label": "Old device backups", "value": 12.8, "unit": "GB"},
            {"label": "Screenshots & temp files", "value": 2341, "unit": "files"},
        ],
        "recommendations": [
            "Remove 8,432 duplicate photos — saves ~12 GB",
            "Delete app data for 23 uninstalled apps — saves 14.2 GB",
            "Remove old iPhone 12 backup — saves 8.4 GB",
        ],
    },
]

GLOBAL_STATS = {
    "total_dark_data": "127.4 GB",
    "accounts_at_risk": 3,
    "total_accounts": 5,
    "avg_growth_rate": 8.2,
    "estimated_cost": 47.0,
    "global_health_score": 53.0,
    "total_storage_gb": 100.0,
    "used_storage_gb": 81.0,
}


# --- Endpoints ---

@app.get("/")
def root():
    return {"service": "Decluttr API", "status": "operational", "version": "1.0.0"}


@app.get("/api/stats", response_model=GlobalStats)
def get_global_stats():
    """Return aggregated global statistics across all cloud accounts."""
    stats = GLOBAL_STATS.copy()
    # Add tiny realistic fluctuation
    stats["global_health_score"] = round(
        stats["global_health_score"] + random.uniform(-0.5, 0.5), 1
    )
    return stats


@app.get("/api/accounts", response_model=List[AccountNode])
def get_accounts():
    """Return all monitored cloud account nodes with current health data."""
    result = []
    for acc in ACCOUNTS:
        a = acc.copy()
        # Simulate live fluctuation
        a["health_score"] = round(
            max(5, min(99, a["health_score"] + random.uniform(-1, 1))), 1
        )
        a["dark_data_ratio"] = round(
            max(5, min(95, a["dark_data_ratio"] + random.uniform(-0.5, 0.5))), 1
        )
        result.append(a)
    return result


@app.get("/api/accounts/{account_id}", response_model=AccountNode)
def get_account(account_id: str):
    """Return detailed data for a specific account node."""
    account = next((a for a in ACCOUNTS if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail=f"Account '{account_id}' not found")
    return account


@app.post("/api/accounts/{account_id}/scan", response_model=DiagnosticResponse)
def run_diagnostic_scan(account_id: str):
    """
    Trigger a deep diagnostic scan on an account node.
    Returns updated health score and AI-generated diagnostic.
    """
    account = next((a for a in ACCOUNTS if a["id"] == account_id), None)
    if not account:
        raise HTTPException(status_code=404, detail=f"Account '{account_id}' not found")

    # Simulate scan computation
    new_health = round(max(5, min(99, account["health_score"] + random.uniform(-3, 3))), 1)
    new_dark = round(max(5, min(95, account["dark_data_ratio"] + random.uniform(-2, 2))), 1)

    diagnostics_pool = [
        f"Scan complete. Health score updated to {new_health}. Dark data ratio stable at {new_dark}%.",
        f"Deep scan identified {random.randint(10, 50)} new redundant files since last scan.",
        f"No new critical issues detected. {new_dark}% dark data ratio is within expected range.",
        f"Alert: growth rate increased by {round(random.uniform(0.5, 2.0), 1)}% since last scan.",
    ]

    return DiagnosticResponse(
        account_id=account_id,
        health_score=new_health,
        dark_data_ratio=new_dark,
        diagnostic=random.choice(diagnostics_pool),
        timestamp=time.time(),
    )


AVAILABLE_SOURCES = [
    {"id": "github", "name": "GitHub", "description": "Repos, issues, gists & wikis"},
    {"id": "notion", "name": "Notion", "description": "Workspaces, pages & databases"},
    {"id": "outlook", "name": "Outlook", "description": "Emails, calendar & attachments"},
    {"id": "onedrive", "name": "OneDrive", "description": "Files, photos & shared docs"},
    {"id": "aws-s3", "name": "AWS S3", "description": "Buckets, objects & storage classes"},
    {"id": "gcs", "name": "Google Cloud Storage", "description": "Buckets & blob storage"},
    {"id": "figma", "name": "Figma", "description": "Design files & component libraries"},
    {"id": "confluence", "name": "Confluence", "description": "Spaces, pages & attachments"},
    {"id": "jira", "name": "Jira", "description": "Projects, issues & attachments"},
    {"id": "box", "name": "Box", "description": "Files, folders & shared links"},
]


@app.get("/api/sources")
def list_available_sources():
    """List all available data sources that can be connected."""
    return {"sources": AVAILABLE_SOURCES}


@app.post("/api/sources/connect", response_model=ConnectSourceResponse)
def connect_source(req: ConnectSourceRequest):
    """Authenticate and connect a new data source using an API key."""
    valid_types = [s["id"] for s in AVAILABLE_SOURCES]
    if req.source_type not in valid_types:
        raise HTTPException(status_code=400, detail=f"Unknown source type '{req.source_type}'")

    if len(req.api_key) < 8:
        raise HTTPException(status_code=401, detail="Invalid API key")

    source_id = f"src_{req.source_type}_{random.randint(1000, 9999)}"

    return ConnectSourceResponse(
        source_id=source_id,
        source_type=req.source_type,
        status="connected",
        message=f"Successfully connected to {req.source_type}. Ready for analysis.",
        timestamp=time.time(),
    )


@app.post("/api/sources/{source_id}/analyze", response_model=AnalysisResult)
def analyze_source(source_id: str):
    """Run a dark data analysis on a connected source."""
    storage_used = round(random.uniform(2, 25), 1)
    storage_total = round(random.uniform(storage_used + 5, 50), 0)
    dark_ratio = round(random.uniform(20, 70), 1)
    health = round(random.uniform(25, 80), 0)
    files = random.randint(800, 8000)
    dupes = random.randint(40, 600)

    recs = [
        f"Remove {dupes} duplicate files — saves ~{round(dupes * 0.008, 1)} GB",
        f"Archive {random.randint(100, 2000)} files unaccessed for 90+ days",
        f"Delete {random.randint(5, 30)} empty folders and orphaned metadata",
        f"Review {round(storage_used * dark_ratio / 100, 1)} GB of dark data for cleanup",
    ]

    return AnalysisResult(
        source_id=source_id,
        source_type=source_id.split("_")[1] if "_" in source_id else "unknown",
        storage_used=f"{storage_used} GB",
        storage_total=f"{int(storage_total)} GB",
        dark_data_ratio=dark_ratio,
        health_score=health,
        files_scanned=files,
        duplicates=dupes,
        recommendations=recs,
        timestamp=time.time(),
    )


@app.get("/api/health")
def health_check():
    return {"status": "ok", "timestamp": time.time()}
