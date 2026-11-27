import { apiRequest } from './api.js';
import { INITIAL_CAMERAS } from '../utils/demoData.js';

const LOCAL_CAMERAS_KEY = 'trafficsense_local_cameras_v1';

function loadLocalCameras() {
  if (typeof window === 'undefined') return INITIAL_CAMERAS;
  try {
    const raw = window.localStorage.getItem(LOCAL_CAMERAS_KEY);
    if (!raw) return INITIAL_CAMERAS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CAMERAS;
  } catch {
    return INITIAL_CAMERAS;
  }
}

function saveLocalCameras(cameras) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LOCAL_CAMERAS_KEY, JSON.stringify(cameras));
}

export async function fetchCameras() {
  try {
    const data = await apiRequest('/api/cameras');
    return { isDemo: false, connected: true, cameras: data };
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
      body: JSON.stringify(cameraPayload),
    });
    return { synced: true, camera: created };
  } catch {
    const current = loadLocalCameras();
    const newCamera = {
      ...cameraPayload,
      streamEndpoint: `/api/traffic/stream/${cameraPayload.id}`,
      isDemo: true,
      pendingBackendSync: true,
    };
    const updated = [newCamera, ...current];
    saveLocalCameras(updated);
    return { synced: false, camera: newCamera };
  }
}

export async function updateCamera(cameraId, cameraPayload) {
  try {
    const updatedCam = await apiRequest(`/api/cameras/${encodeURIComponent(cameraId)}`, {
      method: 'PUT',
      body: JSON.stringify(cameraPayload),
    });
    return { synced: true, camera: updatedCam };
  } catch {
    const current = loadLocalCameras();
    const updated = current.map((cam) =>
      cam.id === cameraId
        ? { ...cam, ...cameraPayload, pendingBackendSync: true }
        : cam
    );
    saveLocalCameras(updated);
    return { synced: false, camera: updated.find((c) => c.id === cameraId) };
  }
}

export async function deleteCamera(cameraId) {
  try {
    await apiRequest(`/api/cameras/${encodeURIComponent(cameraId)}`, {
      method: 'DELETE',
    });
    return { synced: true };
  } catch {
    const current = loadLocalCameras();
    const updated = current.filter((cam) => cam.id !== cameraId);
    saveLocalCameras(updated);
    return { synced: false };
  }
}
