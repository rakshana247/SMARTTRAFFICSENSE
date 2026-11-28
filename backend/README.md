# Smart TrafficSense Backend

FastAPI backend for the Smart TrafficSense React dashboard.

## Features
- Camera CRUD and traffic overview
- Video upload and background processing
- YOLO11n vehicle detection with ByteTrack tracking
- Annotated MJPEG stream and processed MP4 output
- Vehicle-class counts and heuristic congestion levels
- Incident creation/listing/status updates with source labels
- Route alternatives using OSMnx + NetworkX when road graph access is available
- Open-Meteo weather advisory endpoint
- SQLite traffic metrics and analytics summary

## Setup (macOS / Apple Silicon)
```bash
brew install ffmpeg
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
Open http://127.0.0.1:8000/docs

The first video run downloads `yolo11n.pt` automatically if it is not present.
Ultralytics will use Apple MPS when available; otherwise it falls back to CPU.
For a first run, use a short MP4 clip (15–30 seconds).

## Important demo limitations
- YOLO's COCO classes do not include auto-rickshaw as a separate class.
- Vehicle counts are tracked instances, not guaranteed unique real-world vehicle counts.
- Congestion thresholds are heuristic and depend on camera angle and scene.
- Possible accident detection is only a heuristic alert; an operator must confirm it.
- Weather/rainfall is not proof of waterlogging. Waterlogging/construction can be manually reported.
- Route travel times are estimates based on OSM road lengths and assumed speeds, not live traffic.
- Camera road labels and coordinates are operator-entered, not proof of a real CCTV location.

## Frontend API
The API includes the dashboard endpoints:
`/health`, `/api/traffic/overview`, `/api/traffic/live/{camera_id}`,
`/api/traffic/stream/{camera_id}`, `/api/traffic/upload`,
`/api/traffic/jobs/{job_id}`, `/api/cameras`, `/api/incidents`,
`/api/routing/optimize`, `/api/weather/road-conditions`,
`/api/analytics/summary`.

CORS is open for local development. Restrict it before public deployment.