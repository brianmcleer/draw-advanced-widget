// Spatial reference safety net.
//
// A geometry with no spatial reference is treated by the Maps SDK as WGS84 (latitude/longitude).
// On a map in State Plane, UTM or Web Mercator its coordinates are then read as degrees and the
// drawing lands far away. When a drawing's geometry says WGS84 but its numbers cannot be degrees
// and the map is not WGS84, the map's spatial reference is put back.

const isWgs84 = (sr: any): boolean => !!sr && (sr.isWGS84 === true || sr.wkid === 4326);

const firstXY = (g: any): number[] | null => {
  if (!g) return null;
  if (typeof g.x === 'number' && typeof g.y === 'number') return [g.x, g.y];
  if (typeof g.xmin === 'number' && typeof g.ymin === 'number') return [g.xmin, g.ymin];
  const part = (g.rings && g.rings[0]) || (g.paths && g.paths[0]) || g.points;
  if (part && part[0] && typeof part[0][0] === 'number') return [part[0][0], part[0][1]];
  const c = g.extent && g.extent.center;
  if (c && typeof c.x === 'number') return [c.x, c.y];
  return null;
};

/** True when the geometry claims (or defaulted to) WGS84 but its coordinates are not degrees and the map is not WGS84. */
export const hasLostSpatialReference = (geometry: any, viewSR: any): boolean => {
  if (!geometry || !viewSR || isWgs84(viewSR)) return false;
  const sr = geometry.spatialReference;
  if (sr && !isWgs84(sr)) return false;
  const xy = firstXY(geometry);
  if (!xy || !isFinite(xy[0]) || !isFinite(xy[1])) return false;
  return Math.abs(xy[0]) > 180 || Math.abs(xy[1]) > 90;
};

/** Puts the map's spatial reference back on a graphic that lost it. Returns true when it repaired something. */
export const repairSpatialReference = (graphic: any, viewSR: any): boolean => {
  try {
    const geometry = graphic && graphic.geometry;
    if (!hasLostSpatialReference(geometry, viewSR)) return false;
    const fixed = geometry.clone ? geometry.clone() : geometry;
    fixed.spatialReference = viewSR;
    graphic.geometry = fixed;
    return true;
  } catch (_) {
    return false;
  }
};
