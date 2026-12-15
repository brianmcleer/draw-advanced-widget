# Advanced Draw Widget for ArcGIS Experience Builder

An advanced drawing widget for ArcGIS Experience Builder. It builds on the work of Robert Scheitlin, Adrien Hoff, and others to add a full measurement system, live tooltips, snapping, buffers, line arrows, rich text styling, a My Drawings manager with local-storage save, and import/export across GeoJSON, KML, zipped shapefile, and legacy JSON.

- **Authors:** Brian McLeer, GIS Administrator/Developer, City of Grand Junction, CO; and Jeffrey Thompson, City of Arlington, TX
- **License:** Apache-2.0
- **Discussion, downloads, and feedback:** [Advanced Draw Widget on Esri Community](https://community.esri.com/t5/experience-builder-custom-widgets/advanced-draw-widget-improvements-import-export/ba-p/1618579)

Built and tested on **ArcGIS Experience Builder Developer Edition 1.22** (ArcGIS Maps SDK for JavaScript 5.2) and still runs on 1.21 (Maps SDK 5.1) and 1.19 and 1.20 (Maps SDK 4.34 and 5.0). Per the community thread, the earliest compatible release is Developer Edition 1.17 (Enterprise 11.5); the measurement functions use API features added in 4.32, so it will not run on versions earlier than 1.17.

---

## Installation

This widget ships with a `package.json` and `package-lock.json`, so you do not install each dependency by hand. To add it to your Experience Builder Developer Edition:

1. Copy the `draw-advanced` folder into your client extensions directory:

   ```
   <ExperienceBuilder>/client/your-extensions/widgets/draw-advanced
   ```

   The `manifest.json` must sit directly inside `your-extensions/widgets/draw-advanced/`, not one level deeper (for example `widgets/draw-advanced/draw-advanced/`). Nesting it a second level is the usual cause of a widget not registering.

2. From your Experience Builder **client** directory, run the client install for your version:

   ```bash
   pnpm install      # Experience Builder 1.21 and later
   npm ci            # Experience Builder 1.20 and earlier
   ```

   Both lockfiles ship with the widget (`pnpm-lock.yaml` and `package-lock.json`), so you get the exact tested versions either way. Because the widget lives in `your-extensions` and carries its own `package.json`, Experience Builder installs its dependencies automatically. You do not install shp-write, shpjs, jszip, or proj4 by hand.

3. Start (or restart) the client, then refresh the Builder window. The widget appears under **Insert Widget > Custom**.

> If you add the widget to an Experience Builder that is already running, re-run the client install and restart the dev server so the new dependencies are picked up. Editing a source file generally only needs a Builder refresh.

### Manual install (only if you are not using the lockfile)

```bash
npm install --save @mapbox/shp-write
npm install --save shpjs jszip
```

## Dependencies

| Package | Purpose |
| --- | --- |
| `@mapbox/shp-write` | Export drawings to zipped shapefile |
| `shpjs` | Parse imported shapefiles to GeoJSON |
| `jszip` | Read and write the shapefile ZIP container |
| `proj4` | Fallback coordinate transform for imports when the Maps SDK projection engine is unavailable |

`seamless-immutable` is resolved from the jimu framework, so it is not listed here. Exact versions of the listed packages are pinned in `package.json` and frozen in `package-lock.json` and `pnpm-lock.yaml`.

### About the `.d.ts` files in `src/`

The GitHub repo carries `src/exb-editor-shims.d.ts` and `src/declarations.d.ts`. They exist only so Visual Studio can type check this widget on its own; the Experience Builder build ignores them. The release zip leaves the editor shim out on purpose: its ambient `declare module 'react' | 'jimu-*' | 'esri/*'` blocks are not file-scoped, so a copy sitting in `your-extensions` rewrites those types for every other widget in the folder and floods `tsc` with errors. If you clone the repo instead of using the zip and see that happen, delete `src/exb-editor-shims.d.ts`; nothing else depends on it.

---

## Features

### Draw tab
- **Drawing tools:** point, line, freehand line, text, rectangle, polygon, freehand polygon, circle, and an optional triangle tool, in a two-row layout with clear Drawing Mode, Edit Mode, and No Drawings indicators. Optional curve drawing tools can be enabled in the widget settings.
- **Measurement system:** real-time area, perimeter, length, radius, and coordinate calculations; geodetic or planar based on spatial reference; distance and area units including user-defined custom units; per-segment line measurements; configurable decimal precision and per-metric toggles.
- **Tooltips:** live length, area, perimeter, radius, and coordinate readouts while drawing, with smart placement and styling.
- **Snapping:** detects all visible snappable layers (feature, graphics, CSV, GeoJSON, WFS, sublayers) with an adjustable pixel tolerance (15 by default), self-snapping, and temporary disable via Ctrl/Cmd. Optional alignment grid.
- **Buffers:** add buffers to points, lines, polygons, and circles with configurable distance, unit, and opacity; an outline-only option (transparent fill, solid stroke) and optional custom buffer colors, with independent fill and outline colors, that override the color inherited from the source drawing. Buffers update when the parent is reshaped and are included in import and export.
- **Line arrows:** add direction arrowheads to straight and freehand lines.
- **Text tool:** expanded font library, real-time preview, rotation, multi-line support, and outline/halo controls.
- **Layer management:** toggle the drawing layer in the map layer list and set a custom layer name.

### My Drawings tab
- **Save and restore:** local-storage save with user consent, per-application or global scope, and session continuity on the same device and browser.
- **Import/Export:** GeoJSON, KML, zipped shapefile, and legacy JSON, plus a format compatible with the out-of-the-box EB Draw widget import/export.
- **Organization:** individual and bulk selection, manual and attribute-based sorting, name filtering, collapse/expand, zoom-all and zoom-to, and move up/down to control draw order.
- **Editing:** inline rename, symbol and text styling, copy/duplicate, lock to prevent edits, notes and labeling, and per-drawing visibility and measurement toggles.
- **Operations:** undo/redo, bulk delete with confirmation, Delete All, and copy/paste of features from map layers.
- **Near Me location:** use any drawing as the location for Esri's Near Me widget. Pick "Set as Near Me location" on the Draw tab or on a drawing in My Drawings, and Near Me buffers and searches around it.

### Integration
- Send a drawn geometry to the Mailing Labels widget as a selection.
- Optional integration with the custom Identify By Query widget.

### Settings & configuration
- **Granular toggles:** enable or disable each drawing tool, major feature (symbol editor, measurements, snapping, buffer, undo/redo, copy-from-map), and each My Drawings action independently.
- **Defaults:** configure default draw mode, layer name, storage scope, maximum saved drawings, default tab, default buffer distance/unit/opacity/color, and customizable measurement label templates.
- **Settings import/export:** save the full widget configuration to an XML file and load it into another application to copy settings between experiences.

For the complete narrative of capabilities and known issues, see the [Esri Community post](https://community.esri.com/t5/experience-builder-custom-widgets/advanced-draw-widget-improvements-import-export/ba-p/1618579).

---

## Languages

The widget speaks the app's language. Experience Builder picks the language from the user's ArcGIS profile, the browser, the `?locale=` URL parameter, or the out-of-the-box **Language Switcher** widget, and Draw Advanced follows along in all 39 languages Experience Builder supports (40 with English).

- Every button, tooltip, screen-reader label, message and help guide line lives in `src/runtime/translations/default.ts` and `src/setting/translations/default.ts` (about 1,370 strings).
- The locale files (`translations/es.js`, `fr.js`, and the rest) are generated with [exb-i18n-kit](https://github.com/brianmcleer/exb-i18n-kit). It reuses the translations Esri already ships with Experience Builder and the ArcGIS Maps SDK, plus Unicode CLDR unit names, so shared words (Undo, Delete, Square Feet, Hectares) match Esri's own widgets exactly.
- Anything Esri does not ship yet shows in English. `i18n/STATUS.md` in the repo lists coverage per language.

**Help translate.** Native speakers are welcome: run `exb-i18n review draw-advanced --locales es` (any locale), fill the `translation` column of `i18n/review/es.csv`, run `exb-i18n import draw-advanced i18n/review/es.csv`, and send a pull request. Hand edits made straight in a locale file are also kept on the next sync.

---

## Known issues

- **Circles are 60-sided polygons.** Any polygon with exactly 60 sides is treated as a circle and given a radius, so a hand-drawn 60-sided polygon or a distorted circle will be measured as a circle.
- **Freehand line segments** generate too many segment labels to be useful; avoid segment labels on freehand lines.
- **Custom units in the Builder** clear the selected default unit on save. Pick a temporary unit, save, then switch back and save again.
- **Curve segment toolbar** (Bezier and arc) is not available. That floating editor is owned by the ArcGIS Sketch widget's internal lifecycle and cannot be triggered from external create calls; it will return if Esri exposes a public plugin API.

---

## Usage telemetry

This widget records anonymous usage counts and errors so the GIS Division can see which widgets and versions are in use and which errors users hit. It records the app id and title, widget name and version, the action name, a truncated error message, the site host name and browser family. It never records usernames, coordinates, addresses, attribute values or URLs with query strings. Where the data goes: on page load the widget asks the app's portal for a public item tagged `exb-beacon-sink` and posts to that table. If your portal has no such item, nothing is sent anywhere. To turn it off for an app, set `"telemetry": false` in the widget's config, or users can enable Do Not Track in their browser. The shared module is `src/shared/beacon.ts`.

## Troubleshooting: `draw-advanced is duplicated`

When you run the client install, Experience Builder registers each widget by the `name` in its `manifest.json` and throws `draw-advanced is duplicated` when that name registers more than once. A single, correctly placed copy cannot duplicate itself, so a second copy is present somewhere. Check, in order:

1. A nested folder `widgets\draw-advanced\draw-advanced`. The manifest must sit directly inside the widget folder, not a second level deep.
2. A leftover folder from an earlier build or version, including any `-copy` folder or a folder under a previous name.
3. A stale compiled build in `client\dist\widgets`. Stop the client, delete the matching folder under `dist\widgets` (or run a clean build), then start again.

---

## Feedback

Please report bugs, ideas, and questions on the [Esri Community blog post](https://community.esri.com/t5/experience-builder-custom-widgets/advanced-draw-widget-improvements-import-export/ba-p/1618579).

---

## Changelog

- 2026-12-10 v4.10.3: Buffer label sits above the buffer with no leader line (old style kept as a setting). Safety net for drawings that lose their spatial reference after an edit.
- 2026-12-04 v4.10.2: New Area Label Position setting (center, above or below center). Fixed the Drawn Graphics layer sometimes turning itself off when measurement labels refreshed.
- 2026-12-04 v4.10.1: Draw tab Undo and Redo hidden until there is something to undo or redo; each greys out when it can't be used. Map zooms and fades respect the reduced motion setting. Copy From Map searches can be cancelled, and its messages are translatable. README updated for Experience Builder 1.22.
- 2026-12-03 v4.10.0: Draw tab Undo and Redo rebuilt. Always shown under the drawing buttons; each click steps back or forward one action (a shape drawn, a move or reshape, or a delete). My Drawings is not affected.

- 2026-12-02 v4.9.5: Fixed Near Me type-check errors against Esri's full jimu-core types (issue #12). No change in behavior.

- 2026-12-01 v4.9.4: Buffers on Web Mercator maps now match the distance entered (they were too small, more so farther north).

- 2026-11-30 v4.9.3: Fixed a page freeze when the opacity slider was used in the grid color picker.

- 2026-11-30 v4.9.2: Fixed the custom grid color not reaching the grid (the grid stayed pink).

- 2026-11-30 v4.9.1: Near Me fixes from review. No more browser alert, a "Set as Near Me location" button on the Draw tab with the other integration buttons, and the setting moved to Integrations.

- 2026-11-25 v4.9.0: Snapping tolerance. A slider under Enable Snapping sets how many pixels away the pointer can be and still snap, and a new setting sets the default. Requested by Jeffrey Thompson.

- 2026-11-24 v4.8.0: Use a drawing as the Near Me location. Each drawing in My Drawings has a "Set as Near Me location" button when the app has a Near Me widget; Near Me buffers and searches around the drawing, the same as a feature picked from a popup. A new setting under My Drawings turns it off.

- 2026-10-08 v4.6.0: Localization. The widget and its settings panel follow the app language in all 39 Experience Builder locales, including the out-of-the-box Language Switcher and the `?locale=` URL parameter. About 640 hardcoded English strings (dialogs, buttons, tooltips, screen-reader labels, status announcements, the unit editor in settings) moved into the translation files; locale files are generated with exb-i18n-kit from the translations Esri ships plus Unicode CLDR unit names, and untranslated strings fall back to English. Fix bug where messages with values (counts, names) showed raw `{placeholders}` when the panel ran without the host widget's translator.

- 2026-09-17 v4.5.2: Maps SDK 5.x fixes reported after the move to Experience Builder 1.21. The widget no longer throws on open when `view.popup` is undefined (the popup is a web component in 5.x); popup suppression now uses `view.closePopup()` with a guarded fallback. Highlight hiding and restore use the 5.x `view.highlights` collection when present and fall back to `MapView.highlightOptions` on 4.x, and the original highlight style is saved and put back instead of being reset to cyan. Packaging: the Visual Studio editor shims (`src/exb-editor-shims*.d.ts`) are no longer included in the release zip because their ambient module declarations rewrote react, jimu and esri types for neighbouring widgets. Also fixed: controller open/close side effects ran on every re-render (re-cancelling the sketch, re-enabling `updateOnGraphicClick` behind the measurement tool, and looping `setState` while closed); closing or unmounting the widget wiped every graphic in `view.graphics`, including the Search pin and other widgets' highlights; unmounting emptied the shared `DrawGL` layer so drawings vanished on page switches when local storage was off; finishing a drawing in single mode left the symbol preview open and popups disabled; a feature copied from Identify without a symbol was silently dropped; GeoJSON and KML imports into State Plane or other non-Web Mercator maps were placed with a linear approximation (proj4 only knows 4326/4269/3857), now projected with the Maps SDK `projectOperator` first; merging overlapping polygons concatenated rings (overlaps rendered as holes) instead of unioning; deleting several drawings at once orphaned the measurement labels of all but the first; My Drawings re-registered its map, graphics and sketch listeners on every initialisation (N duplicate refreshes per change); the measurement-edit pointer handler was attached from an uncancelled timer with a stale tool value, which blocked text placement while edit mode was on; a label drag in progress at unmount left pointer listeners on the view; unguarded DOM lookups in the symbol and color pickers; `localStorage.getItem` outside try/catch in the restore path; an unhandled `goTo` rejection during label edits.

- 2026-07-01 v4.2.2: Fixed the triangle and true-curve tools not switching the widget into Drawing Mode, which had left the Identify widget enabled during those draws. Buffer custom color now supports independent fill and outline colors, and changing one buffer's color no longer restyles the others. Consistent "Send All (N)" count formatting between the Mailing Labels and Identify buttons. Title-case pass across UI labels: buffer options, Clear All Graphics and its delete confirmation, the drawing-mode messages, and the curve menu items. Security: replaced the settings-import XML parser with a controlled text scan and a key allowlist, resolving a CodeQL DOM-based XSS alert (js/xss-through-dom).

- 2026-06-25 v4.2.0: Outline-only buffer option (transparent fill, solid stroke) toggled per buffer; applies live to selected buffers and to new buffers, and persists across reloads. Optional custom buffer color, chosen at creation, that overrides the color inherited from the source drawing. Buffer geometry is now included in all export formats (GeoJSON, shapefile, KML, and ExB Draw) as its own feature, not just as parent attributes. Settings: developer-configurable buffer defaults (distance, unit, opacity, color) and measurement label templates; XML import/export of the full widget configuration to copy settings between applications; settings panel standardized on Jimu UI with developer tooltips and accessibility (WCAG) improvements.

- 2026-06-23 v4.1.0: Triangle tool and optional curve tools (enabled in settings); on-map tooltip overhaul with native Esri styling and Calcite Design System tokens; UI tokenization pass across the widget chrome; text style editor overflow fix; triangle-tool jitter fix.

- 2026-06-11 v4.0.2: Security fixes for CodeQL code scanning alerts

- 2026-06-11 v4.0.1: Security fixes for CodeQL code scanning alerts

- **2026-05-05** Minor bug fix to version 4.0 resolving an issue when merging multiple buffered features.
- **2026-05-01** Version 4: integration with the Identify By Query widget; multi-line numbers supported for text.
- **2026-04-01** Developer Edition 1.20 build available (3.2 = DE 1.20, 3.1 = DE 1.19).
- **2026-02-24** Version 3.1: lock drawing, measurement on/off for one or all, copy one or multiple features, multi-select by click or shape, merge before paste, send to Mailing Labels, more tool/function settings, and sort-order and prior-session bug fixes.
- **2026-02-12** Fixed import of SHP files using regional coordinate systems (for example EPSG:5514).
- **2026-02-05** Version 3: shapefile and KML import/export, storage scope setting, and a My Drawings UI overhaul.
- **2025-10-15** Version 2: buffers, line arrows, GeoJSON import/export, measurement label editing, and Delete All.
- **2025-05-28** Version 1.0.0: initial release.

---

## Credits

Created by **Brian McLeer** (City of Grand Junction, CO) and **Jeffrey Thompson** (City of Arlington, TX), building on contributions from Robert Scheitlin, Adrien Hoff, Mattias Ekström, Jérôme Ray, and Nicholas Cramer. Thanks to the Esri Experience Builder community for feedback and testing.
## Localization verification

The October 2026 i18n pass connects local UI helpers, messages and metadata to the app locale and uses the app locale for date/number formatting. Existing units, currencies and configured format options are preserved. Translation files use Esri wording, shared memory and English fallbacks; machine translations still need language review. Catalog coverage is separate from UI coverage. Changes were checked with the widget’s Experience Builder webpack build and compared against its existing TypeScript diagnostics. Test runtime, settings, accessibility text and locale switching in your target languages.
