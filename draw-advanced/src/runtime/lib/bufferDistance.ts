// Buffer distances on Web Mercator maps.
//
// Web Mercator (wkid 3857 / 102100) is a projected system, but its "meters" are stretched
// by 1 / cos(latitude). A planar buffer of 100 ft therefore covers only 100 x cos(latitude)
// feet on the ground (about 67 ft at 48 degrees north, 78 ft at 39), while the widget's
// measurements are geodesic and show the true length. So:
// - the geometry engine buffer is geodesic on Web Mercator and geographic maps, and
// - the manual fallback scales its distance by 1 / cos(latitude) on Web Mercator.

/** True when buffers should be geodesic: geographic (lat/long) or Web Mercator maps. */
export const useGeodesicBuffer = (sr: any): boolean =>
  !!(sr && (sr.isGeographic || sr.isWebMercator || sr.wkid === 4326 || sr.wkid === 3857 || sr.wkid === 102100 || sr.wkid === 102113))

const isWebMercatorSR = (sr: any): boolean =>
  !!(sr && (sr.isWebMercator || sr.wkid === 3857 || sr.wkid === 102100 || sr.wkid === 102113))

/**
 * Distance in meters to hand the manual (planar) fallback buffer. On Web Mercator the
 * ground distance is scaled to map units at the geometry's latitude; elsewhere it is
 * returned unchanged.
 */
export const fallbackBufferMeters = (geometry: any, distMeters: number, sr: any): number => {
  if (!isWebMercatorSR(sr) || !geometry) return distMeters
  try {
    let y: number | null = null
    if (typeof geometry.y === 'number') y = geometry.y
    else if (geometry.extent?.center && typeof geometry.extent.center.y === 'number') y = geometry.extent.center.y
    else {
      const pts: number[][] = (geometry.rings && geometry.rings[0]) || (geometry.paths && geometry.paths[0]) || []
      if (pts.length) y = pts.reduce((sum, p) => sum + p[1], 0) / pts.length
    }
    if (y === null || !isFinite(y)) return distMeters
    const lat = Math.atan(Math.sinh(y / 6378137))
    const c = Math.cos(lat)
    return c > 0.01 ? distMeters / c : distMeters
  } catch (_) {
    return distMeters
  }
}
