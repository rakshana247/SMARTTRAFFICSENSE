
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CHENNAI_CENTER } from '../../utils/demoData.js';

const isValidCoordinate = (lat, lng) =>
  Number.isFinite(Number(lat)) &&
  Number.isFinite(Number(lng)) &&
  lat !== null &&
  lng !== null &&
  lat !== '' &&
  lng !== '' &&
  Number(lat) >= -90 &&
  Number(lat) <= 90 &&
  Number(lng) >= -180 &&
  Number(lng) <= 180;

export default function RouteMap({
  origin,
  destination,
  routes = [],
  selectedRouteId,
  cameras = [],
  onSelectRoute,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: CHENNAI_CENTER,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;

    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints = [];

    // Plot only cameras with valid coordinates.
    cameras.forEach((cam) => {
      const lat = Number(cam.lat ?? cam.latitude);
      const lng = Number(cam.lng ?? cam.longitude);

      if (!isValidCoordinate(lat, lng)) return;

      const color =
        cam.status === 'Online'
          ? '#10B981'
          : cam.status === 'Maintenance'
            ? '#F59E0B'
            : '#EF4444';

      const marker = L.circleMarker([lat, lng], {
        radius: 5,
        color,
        weight: 2,
        fillColor: '#0F172A',
        fillOpacity: 1,
      });

      marker.bindPopup(
        `<div style="font-size:12px;"><strong>${cam.id ?? 'Camera'}</strong><br/>${cam.name ?? 'Unnamed camera'}<br/>Status: ${cam.status ?? 'Unknown'}</div>`
      );

      marker.addTo(group);
      boundsPoints.push([lat, lng]);
    });

    // Draw unselected routes first.
    const ordered = [...routes].sort((a, b) =>
      a.id === selectedRouteId ? 1 : b.id === selectedRouteId ? -1 : 0
    );

    ordered.forEach((route) => {
      if (!Array.isArray(route.coordinates)) return;

      const validPoints = route.coordinates.filter((pt) => {
        if (!Array.isArray(pt) || pt.length < 2) return false;
        return isValidCoordinate(pt[0], pt[1]);
      });

      if (validPoints.length < 2) return;

      const isSelected = route.id === selectedRouteId;
      const color = isSelected
        ? route.isRecommended
          ? '#38BDF8'
          : '#06B6D4'
        : '#64748B';

      const polyline = L.polyline(validPoints, {
        color,
        weight: isSelected ? 5 : 3,
        opacity: isSelected ? 0.95 : 0.55,
        dashArray: route.isRecommended ? undefined : '6 6',
      });

      polyline.on('click', () => {
        if (onSelectRoute) onSelectRoute(route.id);
      });

      polyline.bindPopup(
        `<div style="font-size:12px;"><strong>${route.label ?? 'Route'}</strong><br/>Via: ${route.via ?? '—'}<br/>Distance: ${route.distanceKm ?? '—'} km</div>`
      );

      polyline.addTo(group);
      boundsPoints.push(...validPoints);
    });

    // Plot origin only when valid.
    if (
      origin &&
      isValidCoordinate(origin.lat, origin.lng)
    ) {
      const lat = Number(origin.lat);
      const lng = Number(origin.lng);

      L.circleMarker([lat, lng], {
        radius: 8,
        color: '#10B981',
        weight: 3,
        fillColor: '#059669',
        fillOpacity: 0.9,
      })
        .bindPopup(`<div style="font-size:12px;"><strong>Origin</strong><br/>${origin.name ?? ''}</div>`)
        .addTo(group);

      boundsPoints.push([lat, lng]);
    }

    // Plot destination only when valid.
    if (
      destination &&
      isValidCoordinate(destination.lat, destination.lng)
    ) {
      const lat = Number(destination.lat);
      const lng = Number(destination.lng);

      L.circleMarker([lat, lng], {
        radius: 8,
        color: '#EF4444',
        weight: 3,
        fillColor: '#DC2626',
        fillOpacity: 0.9,
      })
        .bindPopup(`<div style="font-size:12px;"><strong>Destination</strong><br/>${destination.name ?? ''}</div>`)
        .addTo(group);

      boundsPoints.push([lat, lng]);
    }

    if (boundsPoints.length >= 2) {
      map.fitBounds(boundsPoints, {
        padding: [40, 40],
        maxZoom: 15,
      });
    }
  }, [origin, destination, routes, selectedRouteId, cameras, onSelectRoute]);

  return (
    <div className="relative w-full h-[460px] lg:h-[540px] rounded-md overflow-hidden border border-slate-800 bg-[#0B1220]">
      <div ref={containerRef} className="w-full h-full z-10" />
    </div>
  );
}
