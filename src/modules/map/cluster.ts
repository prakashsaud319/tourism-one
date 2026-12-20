export interface MapPoint {
  id: string;
  latitude: number;
  longitude: number;
}

export interface Cluster<T extends MapPoint> {
  id: string;
  latitude: number;
  longitude: number;
  points: T[];
  isCluster: boolean;
}

/** Web Mercator pixel projection, matching Leaflet's default CRS. */
export function project(latitude: number, longitude: number, zoom: number) {
  const scale = 256 * 2 ** zoom;
  const x = ((longitude + 180) / 360) * scale;
  const sin = Math.sin((latitude * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale;
  return { x, y };
}

/**
 * Grid-free greedy clustering: points within `radiusPx` screen pixels of a
 * cluster seed at the current zoom join that cluster. Deterministic for a
 * given input order, so the map does not reshuffle between renders.
 */
export function clusterPoints<T extends MapPoint>(points: T[], zoom: number, radiusPx = 64): Cluster<T>[] {
  const clusters: Cluster<T>[] = [];
  const seeds: { x: number; y: number }[] = [];
  for (const point of points) {
    const projected = project(point.latitude, point.longitude, zoom);
    let placed = false;
    for (let i = 0; i < clusters.length; i += 1) {
      const dx = projected.x - seeds[i].x;
      const dy = projected.y - seeds[i].y;
      if (dx * dx + dy * dy <= radiusPx * radiusPx) {
        clusters[i].points.push(point);
        const count = clusters[i].points.length;
        clusters[i].latitude = clusters[i].points.reduce((sum, p) => sum + p.latitude, 0) / count;
        clusters[i].longitude = clusters[i].points.reduce((sum, p) => sum + p.longitude, 0) / count;
        clusters[i].isCluster = count > 1;
        placed = true;
        break;
      }
    }
    if (!placed) {
      clusters.push({
        id: `cluster-${point.id}`,
        latitude: point.latitude,
        longitude: point.longitude,
        points: [point],
        isCluster: false,
      });
      seeds.push(projected);
    }
  }
  return clusters;
}
