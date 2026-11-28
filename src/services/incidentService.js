
import { apiRequest } from './api.js';
import { INITIAL_INCIDENTS } from '../utils/demoData.js';

const LOCAL_INCIDENTS_KEY = 'trafficsense_local_incidents_v1';

function loadLocalIncidents() {
  if (typeof window === 'undefined') return INITIAL_INCIDENTS;

  try {
    const raw = window.localStorage.getItem(LOCAL_INCIDENTS_KEY);

    if (!raw) return INITIAL_INCIDENTS;

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_INCIDENTS;
  } catch {
    return INITIAL_INCIDENTS;
  }
}

function saveLocalIncidents(incidents) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(
    LOCAL_INCIDENTS_KEY,
    JSON.stringify(incidents)
  );
}

function normalizeIncident(incident) {
  const sourceLabels = {
    AI_DETECTED: 'AI-Detected',
    MANUAL_REPORT: 'Manual Report',
    SIMULATED: 'Simulated Demo',
    WEATHER_RULE: 'Weather Rule',
  };

  const statusLabels = {
    OPEN: 'Open',
    CONFIRMED: 'Confirmed',
    RESOLVED: 'Resolved',
  };

  const rawDescription = incident.description || '';
  const roadMatch = rawDescription.match(/^Road\/Junction:\s*(.+)\n/);

  return {
    ...incident,
    category: incident.incident_type || incident.type,
    type: incident.incident_type || incident.type,
    cameraId: incident.camera_id,
    detectedAt: incident.created_at,
    roadName: incident.road_name || roadMatch?.[1] || '',
    description: rawDescription.replace(/^Road\/Junction:\s*.+\n/, ''),
    origin: sourceLabels[incident.source] || incident.source,
    status: statusLabels[incident.status] || incident.status,
    confirmed:
      incident.status === 'CONFIRMED' ||
      incident.status === 'RESOLVED',
    severity:
      incident.severity?.charAt(0) +
      incident.severity?.slice(1).toLowerCase(),
  };
}

export async function fetchIncidents() {
  try {
    const data = await apiRequest('/api/incidents');

    return {
      isDemo: false,
      connected: true,
      incidents: data.map(normalizeIncident),
    };
  } catch (err) {
    return {
      isDemo: true,
      connected: false,
      error: err.message,
      incidents: loadLocalIncidents(),
    };
  }
}

export async function reportIncident(payload) {
  try {
    const created = await apiRequest('/api/incidents', {
      method: 'POST',
      body: JSON.stringify({
        incident_type: payload.category,
        camera_id: payload.cameraId
          ? Number(payload.cameraId)
          : null,
        severity: payload.severity.toUpperCase(),
        description: `Road/Junction: ${payload.roadName}\n${payload.description}`,
        source: 'MANUAL_REPORT',
      }),
    });

    return {
      synced: true,
      incident: normalizeIncident(created),
    };
  } catch (err) {
    const current = loadLocalIncidents();

    const newIncident = {
      id: `INC-LOC-${String(Date.now()).slice(-4)}`,
      ...payload,
      detectedAt: new Date().toISOString(),
      status: 'Open',
      origin: 'Manual Report',
      confirmed: false,
      isDemo: true,
      pendingBackendSync: true,
    };

    saveLocalIncidents([newIncident, ...current]);

    return {
      synced: false,
      incident: newIncident,
      error: err.message,
    };
  }
}

export async function confirmIncident(incidentId) {
  try {
    const updated = await apiRequest(
      `/api/incidents/${encodeURIComponent(incidentId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'CONFIRMED',
        }),
      }
    );

    return {
      synced: true,
      incident: normalizeIncident(updated),
    };
  } catch (err) {
    const current = loadLocalIncidents();

    const next = current.map((inc) =>
      inc.id === incidentId
        ? {
            ...inc,
            confirmed: true,
            status: 'Confirmed',
            pendingBackendSync: true,
          }
        : inc
    );

    saveLocalIncidents(next);

    return {
      synced: false,
      incident: next.find((i) => i.id === incidentId),
      error: err.message,
    };
  }
}

export async function resolveIncident(incidentId) {
  try {
    const updated = await apiRequest(
      `/api/incidents/${encodeURIComponent(incidentId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'RESOLVED',
        }),
      }
    );

    return {
      synced: true,
      incident: normalizeIncident(updated),
    };
  } catch (err) {
    const current = loadLocalIncidents();

    const next = current.map((inc) =>
      inc.id === incidentId
        ? {
            ...inc,
            status: 'Resolved',
            confirmed: true,
            pendingBackendSync: true,
          }
        : inc
    );

    saveLocalIncidents(next);

    return {
      synced: false,
      incident: next.find((i) => i.id === incidentId),
      error: err.message,
    };
  }
}
