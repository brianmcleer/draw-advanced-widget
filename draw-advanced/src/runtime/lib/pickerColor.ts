// Start colors for the jimu-ui ColorPicker.
//
// The picker keeps the opacity of the color it opens with. If that color is fully
// see-through (opacity 0), every pick from the color square, hue slider and hex box
// stays see-through, so nothing appears to change until a Standard Color (always
// solid) is picked. This was the "pick a Standard Color first" bug.
//
// Every ColorPicker in the widget passes its color through pickerStartColor. A
// see-through color is handed over as '' (no color): the button then shows an empty
// swatch, which is the truth, and the picker opens on its own solid default.

// The same trap can be reached while the picker is open. Esri's default Standard Colors
// end with a "no color" swatch, rgba(0,0,0,0). Clicking it sets the picker's opacity to 0,
// and from then on the color square, hue slider and hex box all keep opacity 0, so the
// picker looks like it stopped responding until a solid Standard Color is clicked.
// - Pickers where "no color" means nothing (text, halo, buffer, grid) use
//   SOLID_PRESET_COLORS, Esri's list without that swatch.
// - The text background pickers keep the swatch, since "no background" is a real choice.
//   When it is picked they change their React key, which closes the picker and gives it a
//   fresh start the next time it opens.

/** Esri's default Standard Colors without the see-through "no color" swatch. */
export const SOLID_PRESET_COLORS: string[] = ['#ffffff', '#000000', '#631A9D', '#012a84', '#0076ce', '#049546', '#b54900']

/** True when the value is missing or fully see-through (opacity 0). */
export const isClearColor = (value: any): boolean => {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase()
    if (v === '' || v === 'transparent' || v === 'none') return true
    // rgba(r, g, b, 0) and hsla(h, s, l, 0), with commas or the space and slash form
    const fn = /^(?:rgba?|hsla?)\(([^)]*)\)$/.exec(v)
    if (fn) {
      const parts = fn[1].split(/[\s,/]+/).filter(Boolean)
      if (parts.length < 4) return false
      const a = parts[3]
      const n = a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a)
      return isFinite(n) && n === 0
    }
    // #rgba and #rrggbbaa
    if (/^#[0-9a-f]{4}$/.test(v)) return v[4] === '0'
    if (/^#[0-9a-f]{8}$/.test(v)) return v.slice(7) === '00'
    return false
  }
  if (Array.isArray(value)) return value.length >= 4 && Number(value[3]) === 0
  if (typeof value === 'object' && typeof value.a === 'number') return value.a === 0
  return false
}

/**
 * The color to hand a ColorPicker.
 * - A color that can be seen is returned unchanged.
 * - A missing value (nothing set yet) returns the fallback.
 * - A fully see-through color returns '' so the picker does not inherit opacity 0.
 */
export const pickerStartColor = (value: any, fallback: string): string => {
  if (value === null || value === undefined || value === '') return fallback
  if (isClearColor(value)) return ''
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return `rgba(${value[0]},${value[1]},${value[2]},${value[3] ?? 1})`
  if (typeof value === 'object' && typeof value.r === 'number') {
    return `rgba(${value.r},${value.g},${value.b},${typeof value.a === 'number' ? value.a : 1})`
  }
  return fallback
}
