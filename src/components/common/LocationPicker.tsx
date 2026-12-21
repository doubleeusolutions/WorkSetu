import { useState } from 'react';
import { LocateFixed, MapPin, Search, X } from 'lucide-react';
import { KERALA_LOCATIONS } from '@/data/demoSeed';
import { coarsenCoordinates, detectBrowserLocation, geocodeSearch } from '@/lib/geo';
import { useAppStore } from '@/stores/useAppStore';
import type { LocationInfo } from '@/types';

interface LocationPickerProps {
  value?: LocationInfo;
  onChange?: (loc: LocationInfo) => void;
  compact?: boolean;
}

export function LocationPicker({ value, onChange, compact = false }: LocationPickerProps) {
  const { selectedLocation, setSelectedLocation, pushToast } = useAppStore();
  const activeLoc = value ?? selectedLocation;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [remoteResults, setRemoteResults] = useState<LocationInfo[]>([]);

  const handleSelect = (loc: LocationInfo) => {
    if (onChange) onChange(loc);
    else setSelectedLocation(loc);
    setOpen(false);
  };

  const handleDetectGps = async () => {
    setDetecting(true);
    try {
      const point = await detectBrowserLocation();
      const coarse = coarsenCoordinates(point);
      handleSelect({
        id: `gps-${Date.now()}`,
        state: 'Kerala',
        district: 'Detected Area',
        city: 'Near You',
        locality: `Approx (${coarse.lat}, ${coarse.lng})`,
        pincode: '',
        approxLat: coarse.lat,
        approxLng: coarse.lng,
      });
      pushToast({ title: 'Approximate location updated', variant: 'success' });
    } catch (err) {
      pushToast({
        title: 'Could not detect GPS location',
        description: err instanceof Error ? err.message : 'Please select a town manually.',
        variant: 'error',
      });
    } finally {
      setDetecting(false);
    }
  };

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.trim().length >= 3) {
      const hits = await geocodeSearch(text);
      setRemoteResults(
        hits.map((h, i) => {
          const coarse = coarsenCoordinates({ lat: h.lat, lng: h.lng });
          return {
            id: `geo-${i}-${h.lat}`,
            state: h.state || 'India',
            district: h.district || '',
            city: h.city || h.displayName.split(',')[0],
            locality: h.displayName.split(',').slice(0, 2).join(', '),
            pincode: h.pincode || '',
            approxLat: coarse.lat,
            approxLng: coarse.lng,
          };
        })
      );
    } else {
      setRemoteResults([]);
    }
  };

  const filteredLocal = KERALA_LOCATIONS.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      l.city.toLowerCase().includes(q) ||
      l.district.toLowerCase().includes(q) ||
      l.locality.toLowerCase().includes(q) ||
      l.pincode.includes(q)
    );
  });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-[12px] border border-[#E2E8F0] bg-white px-3 min-h-[44px] text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] max-w-[220px]"
      >
        <MapPin className="h-4 w-4 text-[#2563EB] shrink-0" />
        <span className="truncate">
          {compact ? activeLoc.city : `${activeLoc.city}, ${activeLoc.district}`}
        </span>
      </button>

      {open && (
        <div className="absolute left-0 top-12 z-50 w-[310px] sm:w-[340px] rounded-[16px] border border-[#E2E8F0] bg-white p-4 shadow-elevated">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-[#0F172A]">Select Service Area</h4>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close location picker"
              className="p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleDetectGps}
            disabled={detecting}
            className="w-full mb-3 flex items-center justify-center gap-2 rounded-[12px] bg-[#EFF6FF] text-[#2563EB] font-semibold text-sm min-h-[44px] hover:bg-[#DBEAFE]"
          >
            <LocateFixed className="h-4 w-4" />
            {detecting ? 'Detecting location...' : 'Use Current GPS Location'}
          </button>

          <div className="relative mb-3">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="City, locality, or PIN code"
              className="w-full min-h-[42px] rounded-[12px] border border-[#E2E8F0] pl-9 pr-3 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1">
            {filteredLocal.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelect(loc)}
                className="w-full text-left px-3 py-2 rounded-[10px] hover:bg-[#F8FAFC] flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0F172A]">{loc.city}</span>
                  <span className="block text-xs text-[#64748B]">
                    {loc.locality} · {loc.district} {loc.pincode ? `(${loc.pincode})` : ''}
                  </span>
                </div>
              </button>
            ))}

            {remoteResults.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelect(loc)}
                className="w-full text-left px-3 py-2 rounded-[10px] hover:bg-[#EFF6FF] text-sm"
              >
                <span className="font-semibold text-[#2563EB]">{loc.city}</span>
                <span className="block text-xs text-[#64748B] truncate">{loc.locality}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[#64748B]">
            Only approximate service areas are shown publicly for privacy.
          </p>
        </div>
      )}
    </div>
  );
}
