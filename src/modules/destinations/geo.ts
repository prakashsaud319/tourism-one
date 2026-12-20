export interface GeoPoint { latitude: number; longitude: number }

const EARTH_RADIUS_KM = 6371.0088;

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function nearbyFromList<T extends GeoPoint>(
  items: T[],
  origin: GeoPoint,
  radiusKm: number,
): Array<T & { distanceKm: number }> {
  return items
    .map((item) => ({ ...item, distanceKm: Math.round(haversineKm(origin, item) * 10) / 10 }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
