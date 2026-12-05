import type { Feature, MultiPolygon, Polygon, Position } from "geojson";

import type { DistrictProperties } from "./indicators";

type District = Feature<Polygon | MultiPolygon, DistrictProperties>;

/** west, south, east, north */
export type Bounds = [number, number, number, number];

export interface PairDistrict {
  properties: DistrictProperties;
  bounds: Bounds;
}

/** The hottest and the coolest dense district of one city, shown side by side in the learning path. */
export interface DistrictPair {
  hot: PairDistrict;
  cool: PairDistrict;
  /** Median population density of the city's districts, in residents per km²: the cut-off for "dense". */
  threshold: number;
}

/** The pair compares districts of one city, because units differ in size between cities. */
const PAIR_CITY = "sao-paulo";
const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
};

function boundsOf(feature: District): Bounds {
  const rings: Position[][] =
    feature.geometry.type === "Polygon" ? [feature.geometry.coordinates[0]!] : feature.geometry.coordinates.map((p) => p[0]!);
  const points = rings.flat();
  return [
    Math.min(...points.map((p) => p[0]!)),
    Math.min(...points.map((p) => p[1]!)),
    Math.max(...points.map((p) => p[0]!)),
    Math.max(...points.map((p) => p[1]!)),
  ];
}

/** Smallest box holding both boxes. */
export function unionBounds(a: Bounds, b: Bounds): Bounds {
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
}

/**
 * Picks the pair from the data: among the districts with at least the median population density,
 * the hottest and the coolest by surface temperature. Nothing about these places is hard-coded.
 * Returns null while the data is missing or too small to compare.
 */
export function buildDistrictPair(districts: District[] | null): DistrictPair | null {
  const city = districts?.filter((f) => f.properties.city === PAIR_CITY && f.properties.unit === "distrito") ?? [];
  if (city.length < 4) return null;
  const threshold = median(city.map((f) => f.properties.population_density));
  const dense = city.filter((f) => f.properties.population_density >= threshold);
  const byTemperature = [...dense].sort((a, b) => a.properties.lst_c - b.properties.lst_c);
  const cool = byTemperature[0]!;
  const hot = byTemperature[byTemperature.length - 1]!;
  return {
    hot: { properties: hot.properties, bounds: boundsOf(hot) },
    cool: { properties: cool.properties, bounds: boundsOf(cool) },
    threshold,
  };
}
