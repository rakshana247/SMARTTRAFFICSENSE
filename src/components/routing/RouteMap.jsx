import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CHENNAI_CENTER } from '../../utils/demoData.js';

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

    const handleResize = () => {
      map.invalidateSize();
    };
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

    // Plot corridor cameras
    cameras.forEach((cam) => {
      const color =
        cam.status === 'Online' ? '#10B981' : cam.status === 'Maintenance' ? '#F59E0B' : '#EF4444';
      const marker = L.circleMarker([cam.lat, cam.lng], {
        radius: 5,
        color,
        weight: 2,
        fillColor: '#0F172A',
        fillOpacity: 1,
      });
      marker.bindPopup(
        `<div style="font-size:12px;"><strong>${cam.id}</strong><br/>${cam.name}<br/>Status: ${cam.status}</div>`
      );
      marker.addTo(group);
    });

    // Plot routes (draw unselected first so selected sits on top)
    const ordered = [...routes].sort((a, b) =>
      a.id === selectedRouteId ? 1 : b.id === selectedRouteId ? -1 : 0
    );

    ordered.forEach((route) => {
      if (!route.coordinates || route.coordinates.length < 2) return;
      const isSelected = route.id === selectedRouteId;
      const color = isSelected
        ? route.isRecommended
          ? '#38BDF8'
          : '#06B6D4'
        : '#64748B';

      const polyline = L.polyline(route.coordinates, {
        color,
        weight: isSelected ? 5 : 3,
        opacity: isSelected ? 0.95 : 0.55,
        dashArray: route.isRecommended ? undefined : '6 6',
      });

      polyline.on('click', () => {
        if (onSelectRoute) onSelectRoute(route.id);
      });

      polyline.bindPopup(
        `<div style="font-size:12px;"><strong>${route.label}</strong><br/>Via: ${route.via}<br/>Distance: ${route.distanceKm} km</div>`
      );
      polyline.addTo(group);
      route.coordinates.forEach((pt) => boundsPoints.push(pt));
    });

    if (origin) {
      const m = L.circleMarker([origin.lat, origin.lng], {
        radius: 8,
        color: '#10B981',
        weight: 3,
        fillColor: '#059669',
        fillOpacity: 0.9,
      }).bindPopup(`<div style="font-size:12px;"><strong>Origin</strong><br/>${origin.name}</div>`);
      m.addTo(group);
      boundsPoints.push([origin.lat, origin.lng]);
    }

    if (destination) {
      const m = L.circleMarker([destination.lat, destination.lng], {
        radius: 8,
        color: '#EF4444',
        weight: 3,
        fillColor: '#DC2626',
        fillOpacity: 0.9,
      }).bindPopup(
        `<div style="font-size:12px;"><strong>Destination</strong><br/>${destination.name}</div>`
      );
      m.addTo(group);
      boundsPoints.push([destination.lat, destination.lng]);
    }

    if (boundsPoints.length >= 2) {
      map.fitBounds(boundsPoints, { padding: [40, 40], maxZoom: 15 });
    }
  }, [origin, destination, routes, selectedRouteId, cameras, onSelectRoute]);

  return (
    <div className="relative w-full h-[460px] lg:h-[540px] rounded-md overflow-hidden border border-slate-800 bg-[#0B1220]">
      <div ref={containerRef} className="w-full h-full z-10" />
    </div>
  );
}
