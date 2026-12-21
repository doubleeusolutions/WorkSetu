import { ENV } from './env';
import type { GeoPoint } from '@/types';

/**
 * Haversine distance in kilometers between two approximate coordinates.
 */
export function calculateDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return Math.round(R * c * 10) / 10;
}

/**
 * Coarsen coordinates (~1.1 km grid) before storing/displaying public service areas
 * so precise residential coordinates are never exposed publicly.
 */
export function coarsenCoordinates(point: GeoPoint): GeoPoint {
  return {
    lat: Math.round(point.lat * 100) / 100,
    lng: Math.round(point.lng * 100) / 100,
  };
}

export async function geocodeSearch(query: string): Promise<
  Array<{
    displayName: string;
    lat: number;
    lng: number;
    city?: string;
    district?: string;
    state?: string;
    pincode?: string;
  }>
> {
  if (!query.trim()) return [];
  try {
    const url = `${ENV.geocodingApiUrl}/search?format=json&countrycodes=in&addressdetails=1&limit=5&q=${encodeURIComponent(
      query
    )}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      address?: Record<string, string>;
    }>;
    return data.map((item) => ({
      displayName: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
      city: item.address?.city || item.address?.town || item.address?.village,
      district: item.address?.state_district || item.address?.county,
      state: item.address?.state,
      pincode: item.address?.postcode,
    }));
  } catch {
    return [];
  }
}

export function detectBrowserLocation(): Promise<GeoPoint> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        reject(new Error(err.message || 'Location permission denied.'));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  });
}
