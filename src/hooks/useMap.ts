import { useEffect, useRef } from 'react';

declare const L: any;

export const useMap = (containerId: string) => {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const routeLayerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map(containerId).setView([-6.2088, 106.8456], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [containerId]);

  const addMarker = (lat: number, lon: number, index: number, total: number) => {
    if (!mapRef.current) return;

    let color = '#3b82f6';
    if (index === 0) color = '#10b981';
    else if (index === total - 1) color = '#ef4444';

    const icon = L.divIcon({
      html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${index + 1}</div>`,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const marker = L.marker([lat, lon], { icon }).addTo(mapRef.current);
    markersRef.current.push(marker);
    return marker;
  };

  const clearMarkers = () => {
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
  };

  const drawRoute = (coordinates: [number, number][]) => {
    if (!mapRef.current) return;

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
    }

    routeLayerRef.current = L.polyline(coordinates, {
      color: '#3b82f6',
      weight: 6,
      opacity: 0.8,
    }).addTo(mapRef.current);
  };

  const clearRoute = () => {
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
  };

  const fitBounds = (bounds: [[number, number], [number, number]]) => {
    if (!mapRef.current) return;
    mapRef.current.fitBounds(bounds, { padding: [50, 50] });
  };

  return {
    map: mapRef.current,
    addMarker,
    clearMarkers,
    drawRoute,
    clearRoute,
    fitBounds,
  };
};
