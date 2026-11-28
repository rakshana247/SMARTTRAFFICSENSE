
import { apiRequest, getApiBaseUrl } from './api.js';

import {
  DEMO_ANALYTICS_HISTORY,
  DEMO_OVERVIEW_METRICS,
  DEMO_ROAD_CONGESTION,
  DEMO_TRAFFIC_DENSITY_SERIES,
  DEMO_VEHICLE_DISTRIBUTION,
} from '../utils/demoData.js';

export function getMjpegStreamUrl(cameraId) {
  return `${getApiBaseUrl()}/api/traffic/stream/${encodeURIComponent(cameraId)}`;
}

export async function fetchOverviewSummary() {
  try {
    const [overview, analytics] = await Promise.all([
      apiRequest('/api/traffic/overview'),
      apiRequest('/api/analytics/summary').catch(() => null),
    ]);

    const totals = analytics?.totals || {};
    const timeline = analytics?.timeline || [];

    return {
      isDemo: false,
      connected: true,
      data: {
        metrics: {
          totalVehiclesDetected: overview.vehicle_count ?? 0,
          activeCameras: overview.online_cameras ?? 0,
          totalCameras: overview.total_cameras ?? 0,
          activeIncidents: overview.active_incidents ?? 0,
          overallCondition: overview.congestion ?? 'UNKNOWN',
        },

        densitySeries: timeline.map((item) => ({
          time: item.time,
          vehicles: item.vehicles ?? 0,
        })),

        vehicleDistribution: [
          { name: 'Cars', value: totals.cars ?? 0 },
          { name: 'Motorcycles', value: totals.motorcycles ?? 0 },
          { name: 'Buses', value: totals.buses ?? 0 },
          { name: 'Trucks', value: totals.trucks ?? 0 },
        ],

        roadCongestion: [],
      },
    };
  } catch (err) {
    return {
      isDemo: true,
      connected: false,
      error: err.message,
      data: {
        metrics: DEMO_OVERVIEW_METRICS,
        densitySeries: DEMO_TRAFFIC_DENSITY_SERIES,
        vehicleDistribution: DEMO_VEHICLE_DISTRIBUTION,
        roadCongestion: DEMO_ROAD_CONGESTION,
      },
    };
  }
}

export async function fetchLiveMonitoringStats(cameraId) {
  try {
    const data = await apiRequest(
      `/api/traffic/live/${encodeURIComponent(cameraId)}`
    );

    return {
      isDemo: false,
      connected: true,
      data,
    };
  } catch (err) {
    return {
      isDemo: false,
      connected: false,
      unavailable: true,
      error: err.message,
      data: null,
    };
  }
}

export async function uploadTrafficVideo(cameraId, file) {
  const formData = new FormData();

  formData.append('camera_id', cameraId);
  formData.append('file', file);

  const data = await apiRequest('/api/traffic/upload', {
    method: 'POST',
    body: formData,
    timeoutMs: 15000,
  });

  return {
    connected: true,
    data,
  };
}

export async function fetchJobStatus(jobId) {
  return apiRequest(
    `/api/traffic/jobs/${encodeURIComponent(jobId)}`
  );
}

export async function fetchAnalyticsData(range = '7d') {
  try {
    const data = await apiRequest(
      `/api/analytics/summary?range=${encodeURIComponent(range)}`
    );

    return {
      isDemo: false,
      connected: true,
      data,
    };
  } catch (err) {
    return {
      isDemo: true,
      connected: false,
      error: err.message,
      data: {
        history: DEMO_ANALYTICS_HISTORY,
        hourlyDensity: DEMO_TRAFFIC_DENSITY_SERIES,
        vehicleDistribution: DEMO_VEHICLE_DISTRIBUTION,
        roadCongestion: DEMO_ROAD_CONGESTION,
      },
    };
  }
}
