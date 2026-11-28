
import { apiRequest } from './api.js';
import { INITIAL_CAMERAS } from '../utils/demoData.js';

const LOCAL_CAMERAS_KEY = 'trafficsense_local_cameras_v1';

function normalizeCamera(cam) {
  return {
    ...cam,
    location: cam.road_name || cam.location || 'Unassigned road',
    status:
      cam.status === 'ONLINE' || cam.status === 'Online'
        ? 'Online'
        : 'Offline',
  };
}

function loadLocalCameras() {
  if (typeof window === 'undefined') return INITIAL_CAMERAS;

  try {
    const raw = window.localStorage.getItem(LOCAL_CAMERAS_KEY);

    if (!raw) return INITIAL_CAMERAS;

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_CAMERAS;
  } catch {
    return INITIAL_CAMERAS;
  }
}

function saveLocalCameras(cameras) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(
    LOCAL_CAMERAS_KEY,
    JSON.stringify(cameras)
  );
}

function toBackendPayload(payload) {
  const result = { ...payload };

  if (result.location !== undefined && result.road_name === undefined) {
    result.road_name = result.location;
  }

  delete result.location;
  delete result.streamEndpoint;
  delete result.pendingBackendSync;
  delete result.isDemo;

  if (typeof result.status === 'string') {
    result.status = result.status.toUpperCase();
  }

  return result;
}

export async function fetchCameras() {
  try {
    const data = await apiRequest('/api/cameras');

    const cameras = data.map(normalizeCamera);

    return {
      isDemo: false,
      connected: true,
      cameras,
    };
  } catch (err) {
    return {
      isDemo: true,
      connected: false,
      error: err.message,
      cameras: loadLocalCameras(),
    };
  }
}

export async function createCamera(cameraPayload) {
  try {
    const created = await apiRequest('/api/cameras', {
      method: 'POST',
      body: JSON.stringify(toBackendPayload(cameraPayload)),
    });

    return {
      synced: true,
      camera: normalizeCamera(created),
    };
  } catch (err) {
    const current = loadLocalCameras();

    const newCamera = {
      ...cameraPayload,
      id: cameraPayload.id || `LOCAL-${Date.now()}`,
      location: cameraPayload.location || 'Unassigned road',
      status: cameraPayload.status || 'Offline',
      streamEndpoint: `/api/traffic/stream/${cameraPayload.id || ''}`,
      isDemo: true,
      pendingBackendSync: true,
    };

    const updated = [newCamera, ...current];

    saveLocalCameras(updated);

    return {
      synced: false,
      camera: newCamera,
      error: err.message,
    };
  }
}

export async function updateCamera(cameraId, cameraPayload) {
  try {
    const updatedCam = await apiRequest(
      `/api/cameras/${encodeURIComponent(cameraId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(toBackendPayload(cameraPayload)),
      }
    );

    return {
      synced: true,
      camera: normalizeCamera(updatedCam),
    };
  } catch (err) {
    const current = loadLocalCameras();

    const updated = current.map((cam) =>
      String(cam.id) === String(cameraId)
        ? {
            ...cam,
            ...cameraPayload,
            pendingBackendSync: true,
          }
        : cam
    );

    saveLocalCameras(updated);

    return {
      synced: false,
      camera: updated.find(
        (cam) => String(cam.id) === String(cameraId)
      ),
      error: err.message,
    };
  }
}

export async function deleteCamera(cameraId) {
  try {
    await apiRequest(
      `/api/cameras/${encodeURIComponent(cameraId)}`,
      {
        method: 'DELETE',
      }
    );

    return { synced: true };
  } catch (err) {
    const current = loadLocalCameras();

    const updated = current.filter(
      (cam) => String(cam.id) !== String(cameraId)
    );

    saveLocalCameras(updated);

    return {
      synced: false,
      error: err.message,
    };
  }
}
