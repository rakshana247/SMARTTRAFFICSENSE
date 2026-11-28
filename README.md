# Smart TrafficSense
### AI-Powered Real-Time Traffic Monitoring and Route Optimisation

Smart TrafficSense is an AI-powered traffic management prototype designed to assist urban traffic monitoring through computer vision, road-network analysis, weather information and interactive visualisation.

## Key Features

- Traffic video upload and camera management
- YOLO11n vehicle detection and ByteTrack tracking
- Vehicle counting and congestion estimation
- Annotated traffic video preview
- Traffic incident detection indicators and manual reporting
- Alternative route recommendations using OSMnx and NetworkX
- Weather and road-condition advisories
- Historical traffic analytics dashboard
- Interactive maps using Leaflet and OpenStreetMap

## Technology Stack

**Frontend:** React, Vite, Tailwind CSS, Leaflet, Recharts

**Backend:** Python, FastAPI, SQLite, SQLAlchemy

**AI & Data Processing:** YOLO11n, ByteTrack, OpenCV

**Routing:** OSMnx, NetworkX, Dijkstra's shortest-path algorithm

**Weather:** Open-Meteo

## Project Structure

```text
SMARTTRAFFICSENSE/
├── src/                 # React frontend
├── public/
├── backend/
│   ├── app/
│   ├── tests/
│   ├── requirements.txt
│   └── README.md
├── package.json
└── README.md
```

## Running the Project

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API documentation: `http://localhost:8000/docs`

## Routing Data

The routing engine uses a locally cached Chennai OpenStreetMap road graph processed using OSMnx and NetworkX.

The 336 MB GraphML file is excluded from this repository. For offline routing, place it at:

`backend/data/routing/chennai_drive.graphml`

If unavailable, the backend attempts to retrieve road-network data from OpenStreetMap, subject to network and API availability.

Route distances and travel times are estimates based on road-network data and assumed speeds, not verified live traffic conditions.

## Important Notes

- Vehicle detection uses supported YOLO COCO classes.
- Incident indicators require operator review and do not confirm accidents.
- Weather advisories do not independently confirm waterlogging.
- The system is a decision-support prototype, not a deployed city-wide traffic control system.

## Repository

https://github.com/rakshana247/SMARTTRAFFICSENSE

Developed for AVISHKAAR Season 4 Hackathon 2026.