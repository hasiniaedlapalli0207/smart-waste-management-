import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const wasteColors = {
  recyclable: '#10B981',
  'non-recyclable': '#EF4444',
  donatable: '#F59E0B',
};

const priorityRadius = {
  low: 6,
  medium: 8,
  high: 10,
  critical: 14,
};

const MapView = ({ reports = [], height = '400px', onMarkerClick, selectable = false, onLocationSelect, center }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (mapInstanceRef.current) return;

    const defaultCenter = center || [28.6139, 77.2090]; // Delhi
    const map = L.map(mapRef.current).setView(defaultCenter, 11);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    // Click handler for location selection
    if (selectable) {
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng]).addTo(map);
        }
        onLocationSelect?.({ lat, lng });
      });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update markers when reports change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || selectable) return;

    // Clear existing markers (except selection marker)
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    // Add report markers
    reports.forEach((report) => {
      if (!report.location?.coordinates) return;
      const [lng, lat] = report.location.coordinates;
      if (!lat || !lng) return;

      const color = wasteColors[report.wasteType] || '#94A3B8';
      const radius = priorityRadius[report.priority] || 8;

      const marker = L.circleMarker([lat, lng], {
        radius,
        fillColor: color,
        color: color,
        weight: 2,
        opacity: 0.8,
        fillOpacity: 0.5,
      }).addTo(map);

      marker.bindPopup(`
        <div style="min-width:180px">
          <strong>${report.title}</strong><br/>
          <span style="font-size:11px;color:#94A3B8">${report.address || 'No address'}</span><br/>
          <span style="color:${color};font-weight:600;font-size:12px">${report.wasteType}</span>
          <span style="margin-left:8px;font-size:12px">Priority: ${report.priority}</span>
        </div>
      `);

      marker.on('click', () => onMarkerClick?.(report));
    });

    // Fit bounds if we have reports
    if (reports.length > 0) {
      const validReports = reports.filter(r => r.location?.coordinates?.[0] && r.location?.coordinates?.[1]);
      if (validReports.length > 0) {
        const bounds = validReports.map(r => [r.location.coordinates[1], r.location.coordinates[0]]);
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
      }
    }
  }, [reports]);

  return (
    <div
      ref={mapRef}
      style={{ height, width: '100%', borderRadius: '12px', zIndex: 1 }}
    />
  );
};

export default MapView;
