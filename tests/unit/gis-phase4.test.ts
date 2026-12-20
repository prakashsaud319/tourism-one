import { describe, expect, it } from "vitest";
import {
  categoryColor,
  inBBox,
  isValidCoordinate,
  mapOsrmResponse,
  mapOverpassElements,
  overpassQuery,
  parseBBox,
  reportIsActive,
} from "@/modules/map/gis";

describe("Phase 4 GIS helpers", () => {
  it("validates coordinates", () => {
    expect(isValidCoordinate(28.96, 80.18)).toBe(true);
    expect(isValidCoordinate(91, 80)).toBe(false);
    expect(isValidCoordinate(28, 181)).toBe(false);
    expect(isValidCoordinate(Number.NaN, 80)).toBe(false);
  });

  it("parses bounding boxes and tests containment", () => {
    const box = parseBBox("80,28,81,29");
    expect(box).toEqual({ minLng: 80, minLat: 28, maxLng: 81, maxLat: 29 });
    expect(inBBox({ latitude: 28.96, longitude: 80.18 }, box!)).toBe(true);
    expect(inBBox({ latitude: 27.7, longitude: 85.3 }, box!)).toBe(false);
    expect(parseBBox("81,29,80,28")).toBeNull();
    expect(parseBBox("nonsense")).toBeNull();
    expect(parseBBox(null)).toBeNull();
  });

  it("builds a bounded Overpass query for essential services", () => {
    const query = overpassQuery(28.96, 80.18, 10);
    expect(query).toContain('node["amenity"="hospital"](around:10000,28.96,80.18)');
    expect(query).toContain('node["amenity"="police"]');
    expect(overpassQuery(28.96, 80.18, 500)).toContain("around:50000");
  });

  it("maps OSM elements without inventing names or contacts", () => {
    const services = mapOverpassElements([
      { type: "node", id: 1, lat: 28.97, lon: 80.19, tags: { amenity: "hospital", name: "Mahakali Hospital" } },
      { type: "node", id: 2, lat: 28.98, lon: 80.2, tags: { amenity: "pharmacy" } },
      { type: "way", id: 3, tags: { amenity: "police" } },
    ]);
    expect(services).toHaveLength(2);
    expect(services[0]).toMatchObject({ name: "Mahakali Hospital", type: "Hospital", source: "OpenStreetMap" });
    expect(services[1].name).toContain("unnamed in OpenStreetMap");
  });

  it("maps OSRM routes with provider distance/time and lat-lng geometry", () => {
    const route = mapOsrmResponse({
      routes: [{
        distance: 52340, duration: 5400,
        geometry: { coordinates: [[80.18, 28.96], [80.58, 28.69]] },
      }],
    });
    expect(route?.distanceKm).toBe(52.3);
    expect(route?.durationMinutes).toBe(90);
    expect(route?.geometry[0]).toEqual([28.96, 80.18]);
    expect(route?.note).toContain("does not confirm current road condition");
    expect(mapOsrmResponse({ routes: [] })).toBeNull();
    expect(mapOsrmResponse(null)).toBeNull();
  });

  it("colours categories distinctly and expires reports", () => {
    expect(categoryColor("Lake")).not.toBe(categoryColor("Temple"));
    expect(categoryColor("Unknown")).toBe("#123524");
    const now = new Date("2026-12-20");
    expect(reportIsActive({ status: "SUBMITTED", expiresAt: "2026-12-25" }, now)).toBe(true);
    expect(reportIsActive({ status: "SUBMITTED", expiresAt: "2026-12-01" }, now)).toBe(false);
    expect(reportIsActive({ status: "REJECTED", expiresAt: null }, now)).toBe(false);
    expect(reportIsActive({ status: "VERIFIED", expiresAt: null }, now)).toBe(true);
  });
});
