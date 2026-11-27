import { apiRequest } from './api.js';
import { INITIAL_INCIDENTS } from '../utils/demoData.js';

const LOCAL_INCIDENTS_KEY = 'trafficsense_local_incidents_v1';

function loadLocalIncidents() {
  if (typeof window === 'undefined') return INITIAL_INCIDENTS;
  try {
    const raw = window.localStorage.getItem(LOCAL_INCIDENTS_KEY);
    if (!raw) return INITIAL_INCIDENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_INCIDENTS;
  } catch {
    return INITIAL_INCIDENTS;
  }
}

function saveLocalIncidents(incidents) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LOCAL_INCIDENTS_KEY, JSON.stringify(incidents));
}

export async function fetchIncidents() {
  try {
    const data = await apiRequest('/api/incidents');
    return { isDemo: false, connected: true, incidents: data };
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
      body: JSON.stringify(payload),
    });
    return { synced: true, incident: created };
  } catch {
    const current = loadLocalIncidents();
    const newIncident = {
      id: `INC-LOC-${String(Date.now()).slice(-4)}`,
      ...payload,
      detectedAt: new Date().toISOString(),
      status: 'Confirmed',
      origin: 'Manual Report',
      confirmed: true,
      isDemo: true,
      pendingBackendSync: true,
    };
    saveLocalIncidents([newIncident, ...current]);
    return { synced: false, incident: newIncident };
  }
}

export async function confirmIncident(incidentId) {
  try {
    const updated = await apiRequest(`/api/incidents/${encodeURIComponent(incidentId)}/confirm`, {
      method: 'PATCH',
    });
    return { synced: true, incident: updated };
  } catch {
    const current = loadLocalIncidents();
    const next = current.map((inc) =>
      inc.id === incidentId
        ? { ...inc, confirmed: true, status: 'Confirmed', pendingBackendSync: true }
        : inc
    );
    saveLocalIncidents(next);
    return { synced: false, incident: next.find((i) => i.id === incidentId) };
  }
}

export async function resolveIncident(incidentId) {
  try {
    const updated = await apiRequest(`/api/incidents/${encodeURIComponent(incidentId)}/resolve`, {
      method: 'PATCH',
    });
    return { synced: true, incident: updated };
  } catch {
    const current = loadLocalIncidents();
    const next = current.map((inc) =>
      inc.id === incidentId
        ? { ...inc, status: 'Resolved', confirmed: true, pendingBackendSync: true }
        : inc
    );
    saveLocalIncidents(next);
    return { synced: false, incident: next.find((i) => i.id === incidentId) };
  }
}
