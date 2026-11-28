
import { apiRequest } from './api.js';
import { CHENNAI_JUNCTIONS } from '../utils/demoData.js';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadius = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function buildGeometryDemonstrationRoutes(origin, destination) {
  const directKm = Math.max(
    0.8,
    haversineKm(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng
    )
  );

  const corridorKm = Number((directKm * 1.18).toFixed(2));
  const alt1Km = Number((directKm * 1.34).toFixed(2));
  const alt2Km = Number((directKm * 1.46).toFixed(2));

  const midLat = (origin.lat + destination.lat) / 2;
  const midLng = (origin.lng + destination.lng) / 2;

  return [
    {
      id: 'route-recommended',
      label: 'Recommended Bypass Corridor (Demo Geometry)',
      type: 'Recommended',
      via: 'Royapettah High Rd / TTK Road Bypass',
      distanceKm: alt1Km,
      estimatedDurationMin: null,
      congestionStatus: 'Demo route — not live traffic',
      isRecommended: true,
      isDemo: true,
      coordinates: [
        [origin.lat, origin.lng],
        [midLat + 0.0045, midLng + 0.0085],
        [destination.lat + 0.002, destination.lng + 0.006],
        [destination.lat, destination.lng],
      ],
    },
    {
      id: 'route-primary-anna-salai',
      label: 'Primary Anna Salai Alignment (Demo Geometry)',
      type: 'Alternative',
      via: 'Anna Salai (Mount Road) Main Arterial',
      distanceKm: corridorKm,
      estimatedDurationMin: null,
      congestionStatus: 'Demo route — not live traffic',
      isRecommended: false,
      isDemo: true,
      coordinates: [
        [origin.lat, origin.lng],
        [midLat, midLng],
        [destination.lat, destination.lng],
      ],
    },
    {
      id: 'route-west-arterial',
      label: 'Western Arterial Detour (Demo Geometry)',
      type: 'Alternative',
      via: 'Valluvar Kottam / Usman Road Corridor',
      distanceKm: alt2Km,
      estimatedDurationMin: null,
      congestionStatus: 'Demo route — not live traffic',
      isRecommended: false,
      isDemo: true,
      coordinates: [
        [origin.lat, origin.lng],
        [midLat + 0.003, midLng - 0.0095],
        [destination.lat - 0.001, destination.lng - 0.005],
        [destination.lat, destination.lng],
      ],
    },
  ];
}

export async function calculateRoutes(originId, destinationId) {
  const origin =
    CHENNAI_JUNCTIONS.find((junction) => junction.id === originId) ||
    CHENNAI_JUNCTIONS[0];

  const destination =
    CHENNAI_JUNCTIONS.find((junction) => junction.id === destinationId) ||
    CHENNAI_JUNCTIONS[5];

  try {
    const data = await apiRequest('/api/routing/optimize', {
      method: 'POST',
      body: JSON.stringify({
        origin_lat: origin.lat,
        origin_lon: origin.lng,
        destination_lat: destination.lat,
        destination_lon: destination.lng,
        avoid_incidents: true,
      }),
      timeoutMs: 30000,
    });

    const routes = (data.routes || []).map((route, index) => ({
      id: `backend-route-${index + 1}`,
      label: route.name || `Backend Route ${index + 1}`,
      type: index === 0 ? 'Recommended' : 'Alternative',
      via: route.method || 'OSM road network',
      distanceKm: route.distance_km ?? null,
      estimatedDurationMin: route.estimated_minutes ?? null,
      congestionStatus: 'Estimated — not live traffic',
      isRecommended: index === 0,
      isDemo: false,
      coordinates: route.coordinates || [],
    }));

    if (routes.length === 0) {
      throw new Error('Backend returned no routes');
    }

    return {
      connected: true,
      isDemo: false,
      origin,
      destination,
      routes,
    };
  } catch (err) {
    return {
      connected: false,
      isDemo: true,
      error: err.message,
      origin,
      destination,
      routes: buildGeometryDemonstrationRoutes(origin, destination),
    };
  }
}
