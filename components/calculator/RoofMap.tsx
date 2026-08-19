'use client';
import { useEffect, useRef } from 'react';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';
import { polygonAreaM2 } from '@/lib/solar';

export type LatLng = { lat: number; lng: number };

type Props = {
  center: LatLng;
  points: LatLng[];
  onPointsChange: (points: LatLng[]) => void;
};

const ESRI_IMAGERY = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const ESRI_LABELS = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

export default function RoofMap({ center, points, onPointsChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const leafletRef = useRef<typeof import('leaflet') | null>(null);
  // Guardamos los puntos en una ref para que el handler de click siempre lea el valor actual
  const pointsRef = useRef(points);
  pointsRef.current = points;

  // Inicialización del mapa (una sola vez)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current || mapRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [center.lat, center.lng],
        zoom: 20,
        maxZoom: 21,
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: true,
        // Es una herramienta de dibujo: cada clic debe anadir un vertice.
        // Con el zoom por doble clic activo, dos clics seguidos se pierden.
        doubleClickZoom: false,
      });

      L.tileLayer(ESRI_IMAGERY, {
        maxZoom: 21,
        maxNativeZoom: 19,
        attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
      }).addTo(map);

      L.tileLayer(ESRI_LABELS, { maxZoom: 21, maxNativeZoom: 19, opacity: 0.75 }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);

      map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
        onPointsChange([...pointsRef.current, { lat: e.latlng.lat, lng: e.latlng.lng }]);
      });

      mapRef.current = map;
      // El contenedor puede montarse con tamaño 0 dentro de una animación
      setTimeout(() => map.invalidateSize(), 180);
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recentrar cuando cambia la dirección
  useEffect(() => {
    mapRef.current?.setView([center.lat, center.lng], 20);
  }, [center.lat, center.lng]);

  // Redibujar el polígono cuando cambian los puntos
  useEffect(() => {
    const L = leafletRef.current;
    const layer = layerRef.current;
    if (!L || !layer) return;

    layer.clearLayers();
    if (points.length === 0) return;

    const latlngs = points.map((p) => [p.lat, p.lng] as [number, number]);

    if (points.length >= 3) {
      L.polygon(latlngs, {
        color: '#F7B733',
        weight: 2.5,
        fillColor: '#F7B733',
        fillOpacity: 0.28,
      }).addTo(layer);
    } else if (points.length === 2) {
      L.polyline(latlngs, { color: '#F7B733', weight: 2.5, dashArray: '6 6' }).addTo(layer);
    }

    points.forEach((p, i) => {
      L.circleMarker([p.lat, p.lng], {
        radius: 6,
        color: '#0A2138',
        weight: 2,
        fillColor: i === 0 ? '#E87A2C' : '#FFD166',
        fillOpacity: 1,
      }).addTo(layer);
    });
  }, [points]);

  return <div ref={containerRef} className="h-full w-full" aria-label="Mapa de tejado" />;
}

export { polygonAreaM2 };
