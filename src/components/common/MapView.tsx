import { Circle, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { ENV } from '@/lib/env';

// Fix default Leaflet marker icon paths in bundled builds
const DefaultIcon = L.divIcon({
  className: 'worksetu-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#2563EB;border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  wageText?: string;
  onSelect?: () => void;
}

export function MapView({
  center,
  radiusKm = 15,
  items,
  heightClass = 'h-[380px]',
  onSearchArea,
}: {
  center: { lat: number; lng: number };
  radiusKm?: number;
  items: MapMarkerItem[];
  heightClass?: string;
  onSearchArea?: () => void;
}) {
  return (
    <div className={`relative w-full overflow-hidden rounded-[16px] border border-[#E2E8F0] ${heightClass}`}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={11}
        scrollWheelZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer url={ENV.mapTileUrl} attribution={ENV.mapTileAttribution} />

        {/* Approximate search radius circle */}
        <Circle
          center={[center.lat, center.lng]}
          radius={radiusKm * 1000}
          pathOptions={{ color: '#2563EB', fillColor: '#2563EB', fillOpacity: 0.08, weight: 1.5 }}
        />

        {items.map((item) => (
          <Marker key={item.id} position={[item.lat, item.lng]} icon={DefaultIcon}>
            <Popup>
              <div className="text-xs space-y-1 min-w-[160px]">
                <p className="font-bold text-[#0F172A]">{item.title}</p>
                <p className="text-[#64748B]">{item.subtitle}</p>
                {item.wageText && <p className="font-semibold text-[#16A34A]">{item.wageText}</p>}
                {item.onSelect && (
                  <button
                    type="button"
                    onClick={item.onSelect}
                    className="mt-1 text-[#2563EB] font-semibold underline"
                  >
                    View Details
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {onSearchArea && (
        <button
          type="button"
          onClick={onSearchArea}
          className="absolute top-3 right-3 z-[400] rounded-full bg-white border border-[#E2E8F0] px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-card hover:bg-[#F8FAFC]"
        >
          Search this area
        </button>
      )}
      <div className="absolute bottom-2 left-2 z-[400] rounded-md bg-white/90 px-2 py-0.5 text-[10px] text-[#475569] border border-[#E2E8F0]">
        Approximate service areas shown for privacy
      </div>
    </div>
  );
}
