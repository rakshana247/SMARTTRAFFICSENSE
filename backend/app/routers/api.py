
import shutil
import uuid
import threading
import asyncio
from pathlib import Path
from datetime import datetime, timedelta

import httpx
import networkx as nx
from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException,
)
from fastapi.responses import StreamingResponse, FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models import Camera, VideoJob, TrafficMetric, Incident
from app.schemas import (
    CameraCreate,
    CameraUpdate,
    IncidentCreate,
    IncidentUpdate,
    RouteRequest,
)
from app.config import settings
from app.services.state import (
    lock,
    latest_frames,
    latest_counts,
    job_state,
)
from app.services.vision.pipeline import run_job


router = APIRouter()


# ============================================================
# ROUTING GRAPH CACHE
# ============================================================

ROUTING_CACHE_DIR = Path("data/routing")
ROUTING_CACHE_FILE = ROUTING_CACHE_DIR / "chennai_drive.graphml"

ROUTING_GRAPH = None
ROUTING_GRAPH_LOCK = threading.Lock()


def get_chennai_road_graph():
    """
    Load the locally cached Chennai road graph.
    Download and save it only if no cached graph exists.
    """

    global ROUTING_GRAPH

    if ROUTING_GRAPH is not None:
        return ROUTING_GRAPH

    with ROUTING_GRAPH_LOCK:

        if ROUTING_GRAPH is not None:
            return ROUTING_GRAPH

        import osmnx as ox

        # OSMnx configuration
        ox.settings.use_cache = True
        ox.settings.requests_timeout = 30
        ox.settings.overpass_rate_limit = True
        ox.settings.overpass_url = "https://overpass-api.de/api"

        ROUTING_CACHE_DIR.mkdir(parents=True, exist_ok=True)

        if ROUTING_CACHE_FILE.exists():

            print("Loading cached Chennai road graph...")

            G = ox.load_graphml(ROUTING_CACHE_FILE)

        else:

            print("Downloading Chennai road graph from OpenStreetMap...")

            G = ox.graph_from_point(
                (13.0450, 80.2400),
                dist=12000,
                network_type="drive",
                simplify=True,
            )

            G = ox.add_edge_speeds(G)
            G = ox.add_edge_travel_times(G)

            ox.save_graphml(
                G,
                filepath=ROUTING_CACHE_FILE,
            )

            print("Chennai road graph cached successfully.")

        ROUTING_GRAPH = G

        return ROUTING_GRAPH


# ============================================================
# HEALTH CHECK
# ============================================================

@router.get("/health")
def health():
    return {
        "status": "ok",
        "service": "Smart TrafficSense API",
        "timestamp": datetime.utcnow().isoformat(),
    }


# ============================================================
# TRAFFIC OVERVIEW
# ============================================================

@router.get("/api/traffic/overview")
def traffic_overview(db: Session = Depends(get_db)):

    cameras = db.query(Camera).all()

    latest = (
        db.query(TrafficMetric)
        .order_by(desc(TrafficMetric.timestamp))
        .limit(1)
        .first()
    )

    open_incidents = (
        db.query(Incident)
        .filter(Incident.status != "RESOLVED")
        .count()
    )

    with lock:
        live = list(latest_counts.values())

    return {
        "total_cameras": len(cameras),
        "online_cameras": sum(
            c.status == "ONLINE" for c in cameras
        ),
        "active_incidents": open_incidents,
        "vehicle_count": latest.total if latest else 0,
        "congestion": latest.congestion if latest else "LOW",
        "cameras": [camera_dict(c) for c in cameras],
        "live_cameras": live,
    }


def camera_dict(c):

    return {
        "id": c.id,
        "name": c.name,
        "road_name": c.road_name,
        "latitude": c.latitude,
        "longitude": c.longitude,
        "status": c.status,
        "created_at": c.created_at.isoformat(),
    }


# ============================================================
# CAMERA MANAGEMENT
# ============================================================

@router.get("/api/cameras")
def list_cameras(db: Session = Depends(get_db)):

    return [
        camera_dict(c)
        for c in db.query(Camera).order_by(Camera.id).all()
    ]


@router.post("/api/cameras")
def create_camera(
    payload: CameraCreate,
    db: Session = Depends(get_db),
):

    c = Camera(**payload.model_dump())

    db.add(c)
    db.commit()
    db.refresh(c)

    return camera_dict(c)


@router.patch("/api/cameras/{camera_id}")
def update_camera(
    camera_id: int,
    payload: CameraUpdate,
    db: Session = Depends(get_db),
):

    c = db.get(Camera, camera_id)

    if not c:
        raise HTTPException(404, "Camera not found")

    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(c, k, v)

    db.commit()
    db.refresh(c)

    return camera_dict(c)


@router.delete("/api/cameras/{camera_id}")
def delete_camera(
    camera_id: int,
    db: Session = Depends(get_db),
):

    c = db.get(Camera, camera_id)

    if not c:
        raise HTTPException(404, "Camera not found")

    db.delete(c)
    db.commit()

    return {
        "deleted": True,
        "camera_id": camera_id,
    }


# ============================================================
# TRAFFIC VIDEO UPLOAD
# ============================================================

@router.post("/api/traffic/upload")
async def upload_video(
    camera_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):

    camera = db.get(Camera, camera_id)

    if not camera:
        raise HTTPException(404, "Camera not found")

    suffix = Path(file.filename or "clip.mp4").suffix.lower()

    if suffix not in {".mp4", ".mov", ".avi", ".mkv"}:
        raise HTTPException(
            400,
            "Upload MP4, MOV, AVI, or MKV video",
        )

    safe_name = f"{uuid.uuid4().hex}{suffix}"

    target = Path(settings.upload_dir) / safe_name

    with target.open("wb") as out:
        shutil.copyfileobj(file.file, out)

    job = VideoJob(
        camera_id=camera_id,
        filename=file.filename or safe_name,
        status="QUEUED",
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    thread = threading.Thread(
        target=run_job,
        args=(job.id, camera_id, str(target)),
        daemon=True,
    )

    thread.start()

    return {
        "job_id": job.id,
        "camera_id": camera_id,
        "status": "QUEUED",
        "filename": job.filename,
    }


# ============================================================
# TRAFFIC JOB STATUS
# ============================================================

@router.get("/api/traffic/jobs/{job_id}")
def get_traffic_job(
    job_id: int,
    db: Session = Depends(get_db),
):

    job = db.get(VideoJob, job_id)

    if not job:
        raise HTTPException(404, "Job not found")

    with lock:
        state = dict(job_state.get(job_id, {}))

    return {
        "job_id": job.id,
        "camera_id": job.camera_id,
        "status": state.get("status", job.status),
        "progress": state.get("progress", job.progress),
        "error": job.error or state.get("error"),
        "details": state,
    }


# ============================================================
# LIVE TRAFFIC
# ============================================================

@router.get("/api/traffic/live/{camera_id}")
def live_traffic(camera_id: int):

    with lock:
        counts = dict(latest_counts.get(camera_id, {}))

    if not counts:
        return {
            "camera_id": camera_id,
            "status": "WAITING_FOR_VIDEO",
            "counts": {},
        }

    return {
        "camera_id": camera_id,
        "status": "LIVE",
        **counts,
    }


# ============================================================
# LIVE VIDEO STREAM
# ============================================================

@router.get("/api/traffic/stream/{camera_id}")
def traffic_stream(camera_id: int):

    async def frames():

        while True:

            with lock:
                frame = latest_frames.get(camera_id)

            if frame:
                yield (
                    b"--frame\r\n"
                    b"Content-Type: image/jpeg\r\n\r\n"
                    + frame
                    + b"\r\n"
                )

            await asyncio.sleep(0.08)

    return StreamingResponse(
        frames(),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )


# ============================================================
# PROCESSED VIDEO
# ============================================================

@router.get("/api/traffic/jobs/{job_id}/video")
def processed_video(
    job_id: int,
    db: Session = Depends(get_db),
):

    job = db.get(VideoJob, job_id)

    if not job:
        raise HTTPException(404, "Job not found")

    path = (
        Path(settings.processed_dir)
        / f"job_{job_id}_annotated.mp4"
    )

    if not path.exists():
        raise HTTPException(
            404,
            "Processed video is not ready",
        )

    return FileResponse(
        path,
        media_type="video/mp4",
        filename=path.name,
    )


# ============================================================
# INCIDENT MANAGEMENT
# ============================================================

def incident_dict(i):

    return {
        "id": i.id,
        "camera_id": i.camera_id,
        "type": i.incident_type,
        "incident_type": i.incident_type,
        "severity": i.severity,
        "description": i.description,
        "source": i.source,
        "status": i.status,
        "latitude": i.latitude,
        "longitude": i.longitude,
        "created_at": i.created_at.isoformat(),
    }


@router.get("/api/incidents")
def list_incidents(db: Session = Depends(get_db)):

    return [
        incident_dict(i)
        for i in db.query(Incident)
        .order_by(desc(Incident.created_at))
        .all()
    ]


@router.post("/api/incidents")
def create_incident(
    payload: IncidentCreate,
    db: Session = Depends(get_db),
):

    allowed = {
        "AI_DETECTED",
        "MANUAL_REPORT",
        "SIMULATED",
        "WEATHER_RULE",
    }

    if payload.source not in allowed:
        raise HTTPException(
            400,
            f"source must be one of {sorted(allowed)}",
        )

    i = Incident(**payload.model_dump())

    db.add(i)
    db.commit()
    db.refresh(i)

    return incident_dict(i)


@router.patch("/api/incidents/{incident_id}")
def update_incident(
    incident_id: int,
    payload: IncidentUpdate,
    db: Session = Depends(get_db),
):

    i = db.get(Incident, incident_id)

    if not i:
        raise HTTPException(404, "Incident not found")

    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(i, k, v)

    db.commit()
    db.refresh(i)

    return incident_dict(i)


# ============================================================
# WEATHER AND ROAD CONDITIONS
# ============================================================

@router.get("/api/weather/road-conditions")
async def road_conditions(
    latitude: float = 13.06,
    longitude: float = 80.25,
):

    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": (
            "temperature_2m,precipitation,rain,"
            "showers,wind_speed_10m"
        ),
    }

    try:

        async with httpx.AsyncClient(timeout=8) as client:

            r = await client.get(url, params=params)
            r.raise_for_status()

            data = r.json().get("current", {})

        rain = float(data.get("precipitation") or 0)

        advisory = (
            "RAIN_REPORTED"
            if rain > 0
            else "NO_CURRENT_RAIN_REPORTED"
        )

        return {
            "latitude": latitude,
            "longitude": longitude,
            "current": data,
            "advisory": advisory,
            "waterlogging_confirmed": False,
            "note": (
                "Rainfall is contextual information, "
                "not proof of waterlogging."
            ),
        }

    except Exception as exc:

        return {
            "latitude": latitude,
            "longitude": longitude,
            "status": "WEATHER_UNAVAILABLE",
            "error": str(exc),
            "note": "Weather service could not be reached.",
        }


# ============================================================
# ROUTE OPTIMIZATION - OSMnx + NetworkX
# ============================================================

@router.post("/api/routing/optimize")
def optimize_route(payload: RouteRequest):

    try:

        import osmnx as ox

        G = get_chennai_road_graph()

        orig = ox.distance.nearest_nodes(
            G,
            payload.origin_lon,
            payload.origin_lat,
        )

        dest = ox.distance.nearest_nodes(
            G,
            payload.destination_lon,
            payload.destination_lat,
        )

        path = nx.shortest_path(
            G,
            orig,
            dest,
            weight="travel_time",
        )

        coords = [
            [G.nodes[n]["y"], G.nodes[n]["x"]]
            for n in path
        ]

        distance = sum(
            float(G.edges[u, v, 0].get("length", 0))
            for u, v in zip(path[:-1], path[1:])
        )

        seconds = sum(
            float(G.edges[u, v, 0].get("travel_time", 0))
            for u, v in zip(path[:-1], path[1:])
        )

        return {
            "routes": [
                {
                    "name": "OSM shortest-time route",
                    "distance_km": round(distance / 1000, 2),
                    "estimated_minutes": round(seconds / 60),
                    "coordinates": coords,
                    "method": "OSMNX_NETWORKX_ESTIMATE",
                }
            ],
            "note": (
                "Estimated from cached OpenStreetMap road "
                "graph and assumed speeds; not live traffic."
            ),
        }

    except Exception as exc:

        return {
            "routes": [],
            "status": "ROUTING_UNAVAILABLE",
            "error": str(exc),
            "note": (
                "Road graph unavailable. The frontend may "
                "show clearly labelled demo geometry."
            ),
        }


# ============================================================
# TRAFFIC ANALYTICS
# ============================================================

@router.get("/api/analytics/summary")
def analytics_summary(db: Session = Depends(get_db)):

    since = datetime.utcnow() - timedelta(hours=24)

    rows = (
        db.query(TrafficMetric)
        .filter(TrafficMetric.timestamp >= since)
        .order_by(TrafficMetric.timestamp)
        .all()
    )

    by_hour = {}

    for row in rows:

        key = row.timestamp.strftime("%H:00")

        bucket = by_hour.setdefault(
            key,
            {
                "time": key,
                "vehicles": 0,
                "cars": 0,
                "motorcycles": 0,
                "buses": 0,
                "trucks": 0,
            },
        )

        bucket["vehicles"] += row.total
        bucket["cars"] += row.cars
        bucket["motorcycles"] += row.motorcycles
        bucket["buses"] += row.buses
        bucket["trucks"] += row.trucks

    return {
        "period": "last_24_hours",
        "samples": len(rows),
        "timeline": list(by_hour.values()),
        "totals": {
            "vehicles": sum(r.total for r in rows),
            "cars": sum(r.cars for r in rows),
            "motorcycles": sum(r.motorcycles for r in rows),
            "buses": sum(r.buses for r in rows),
            "trucks": sum(r.trucks for r in rows),
        },
        "message": (
            "Analytics are based on recorded video samples; "
            "empty results mean no video has been processed yet."
        ),
    }
