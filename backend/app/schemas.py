from pydantic import BaseModel, Field
from typing import Optional

class CameraCreate(BaseModel):
    name: str
    road_name: str = "Unassigned road"
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class CameraUpdate(BaseModel):
    name: Optional[str] = None
    road_name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: Optional[str] = None

class IncidentCreate(BaseModel):
    camera_id: Optional[int] = None
    incident_type: str
    severity: str = "MEDIUM"
    description: str = ""
    source: str = "MANUAL_REPORT"
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class IncidentUpdate(BaseModel):
    status: Optional[str] = None
    severity: Optional[str] = None
    description: Optional[str] = None

class RouteRequest(BaseModel):
    origin_lat: float
    origin_lon: float
    destination_lat: float
    destination_lon: float
    avoid_incidents: bool = True