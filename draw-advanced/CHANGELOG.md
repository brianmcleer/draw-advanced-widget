# Changelog

Newest first. Every release bumps `manifest.json` and `package.json` together.

## 4.10.3 (2026-12-10)

- Changed: the Label Buffer button no longer draws a dotted line to the label. The label now sits just above the buffer. The older look (label off the corner with a leader line) is still available as Buffer Label Placement in the Buffer section of the widget settings. Existing leader lines are removed the next time that buffer updates.
- Added: safety net for drawings that jump far away after an edit. If a drawing's geometry loses its spatial reference (the map then reads it as latitude/longitude), the map's spatial reference is put back after an edit, an undo or redo, and before drawings are saved. A console warning is logged when this happens so the cause can be tracked down.

## 4.10.2 (2026-12-04)

- Added: Area Label Position setting (Measurements section of the widget settings). Choose Center (default), Above center or Below center, with a distance in points, so a polygon's area label does not cover labels that also sit on the center, such as parcel labels. Applies to new drawings; labels can still be dragged. Requested by WrightCountyGIS on Esri Community.
- Fixed: the Drawn Graphics layer could turn itself off, so new drawings seemed to disappear. With measurements on, the widget briefly hid and re-showed the layer to refresh labels. When two of those refreshes landed in the same frame (several labels at once, for example after an undo, redo or delete), the layer stayed hidden. The widget no longer touches the layer's visibility. Reported by Jeffrey Thompson.

## 4.10.1 (2026-12-04)

- Changed: the Draw tab Undo and Redo buttons are hidden again until there is something to undo or redo, as in Jeffrey Thompson's original design. Once either is possible both show, and each greys out when it can't be used. The undo history itself is unchanged.
- Accessibility: when the computer or browser is set to reduce motion, map zooms from My Drawings jump instead of animating, and toasts, menus and panel transitions no longer fade or slide (Esri accessibility guidance).
- Copy From Map: a search that is still running is stopped when you click again, finish a new area selection, press Cancel or Done, or close the widget. Before, a slow layer could still add results after you had moved on (Esri guidance: long work can be cancelled).
- Copy From Map, merge, paste, Identify and Mailing Labels messages (66 strings, including the screen reader announcements) now come from the translation file instead of hard-coded English. New strings are English only until the next exb-i18n-kit sync.
- README: built and tested on Experience Builder 1.22 (Maps SDK 5.2).

## 4.10.0 (2026-12-03)

- Fixed: the Draw tab Undo and Redo buttons were hit or miss and then disappeared. They only used the sketch's own undo, which works only while a shape is still being drawn or edited, and the buttons were hidden whenever that had nothing to offer, which was most of the time.
- Added: Undo and Redo now sit under the drawing buttons on the Draw tab and are always shown (greyed out when there is nothing to undo or redo). Each click steps back or forward one action: a shape drawn with any tool (point, line, area, rectangle, circle, triangle, curve, text, or a shape copied from a map layer), a move or reshape, or a delete (Clear selected, Clear All, Delete key). While a shape is still being drawn or edited, Undo takes back the last point first.
- A shape's measurement labels and buffer come back with it, and the buffer keeps following the shape.
- My Drawings is not affected. Nothing done on the My Drawings tab is recorded, and if anything changes there, the Draw tab history is cleared so Undo can never overwrite it. Up to 50 steps are kept.
- Placing a text label and typing its words count as one step.
- Help guide and the Undo / Redo setting description updated. New strings are English only until the next exb-i18n-kit sync.

## 4.9.5 (2026-12-02)

- Fixed three type-check errors in `src/runtime/lib/nearMe.ts` when building against Esri's full jimu-core types. The record list sent to Near Me was inferred with `type: string` instead of the `'selected'` literal that `DataRecordSet` requires. It is now typed as `DataRecordSet[]`. No change in behavior. Reported by Nicholas Cramer (issue #12).

## 4.9.4 (2026-12-01)

- Fixed: buffers on Web Mercator maps were smaller than the distance entered. A 100 ft buffer measured about 67 ft at 48 degrees north, and about 78 ft in Grand Junction. Web Mercator stretches distances by 1 / cos(latitude), and the buffer was planar while the widget's measurements are geodesic. Buffers are now geodesic on Web Mercator and geographic maps, and the fallback buffer is scaled to the latitude. Maps in a local projection (State Plane, UTM) were not affected. Reported by Kevin Hitchcock.
- Existing buffers keep their old size until they are redrawn or their distance is changed.

## 4.9.3 (2026-11-30)

- Fixed: moving the opacity slider in the grid color picker froze the page. The 4.9.2 grid color fix re-applied the color whenever the grid's color did not match the picked one. The grid stores opacity in 1/255 steps (0.5 comes back as 0.50196), so a see-through color never matched and the widget kept re-applying it without end. Colors are now compared the way the grid stores them, the widget no longer answers its own change events, and it gives up after three tries. Found by Jeffrey Thompson.
- The custom grid color is now written to `gridColor` only. Checked on the live component: setting `customColor` from code does not change the grid; setting `gridColor` does, and the component updates its theme and `customColor` itself.

## 4.9.2 (2026-11-30)

- Fixed: the custom grid color did not reach the grid. The color button showed the picked color while the grid stayed pink. The grid is drawn with the grid controls' `gridColor`; the widget only set `customColor`, which the component copies to `gridColor` when its theme changes, not when it is set from code. So the grid kept the color it had when the theme switched to Custom. The widget now sets both. Broken since the move to the `arcgis-grid-controls` component in 4.7.0. Found by Jeffrey Thompson.

## 4.9.1 (2026-11-30)

From Jeffrey Thompson's review of 4.9.0.

- Fixed: "Set as Near Me location" opened a browser alert. It now shows a short notice in the widget.
- Added: a **Set as Near Me location** button on the Draw tab, next to the Mailing Labels and Identify By Query buttons. It sends the drawing being edited, or the selected drawing(s), or all drawings. The button on each drawing in My Drawings stays.
- Settings: the Near Me option moved from My Drawings to **Integrations**, with the other widget connections. Same config key (`enableMyDrawingsNearMe`), still on unless turned off, so saved apps are not affected.
- Near Me now follows edits made on either tab. Before, it only followed while My Drawings was open.
- Fixed: color pickers that stopped responding after several color changes. Esri's Standard Colors end with a "no color" swatch. Clicking it set the picker's opacity to 0, and every pick after that from the color square, hue slider or hex box stayed invisible until a solid Standard Color was clicked. The text, halo, measurement, buffer and grid pickers no longer show that swatch. The text background pickers keep it, since "no background" is a real choice, and now close when it is picked so the next pick starts solid.
- Color pickers: a see-through color now shows an empty swatch on the button. In 4.9.0 the My Drawings text editor showed yellow there when the text had no background.
- Settings: cleaned up Measurement Units. The Default Linear Unit and Default Area Units labels now sit above their dropdowns, so long unit names no longer squeeze the label off the panel. Removed the superscript note; superscripts display correctly in the builder now.
- Internal: the Near Me code moved to `src/runtime/lib/nearMe.ts` so both buttons share it.

## 4.9.0 (2026-11-25)

- Added: **Snapping tolerance**. A slider under Enable Snapping sets how close the pointer has to be, in screen pixels, before it snaps (1 to 50). It applies right away, to feature snapping and to the triangle and curve tools, and is remembered in the browser with the other snapping choices.
- Settings: a **Default snapping tolerance (pixels)** box under Snapping sets the starting value. Undefined means 15, the fixed value used before, so existing apps behave the same.
- Fixed: "When first selecting a Background Color, you must first change to one of the Standard Colors" (a known issue since the first release). The color picker keeps the opacity of the color it opens with, and "no background" is fully see-through, so every pick from the color square stayed invisible until a Standard Color (always solid) was picked. The picker now opens on a solid color. Fixed in both places: the Text tool and the text editor in My Drawings.
- The same guard is on every color picker in the widget (text, halo, background, measurement text and halo, buffer fill and outline, grid, and the default buffer color in settings), so dragging opacity to 0 can no longer leave a picker stuck. Shared code: `src/runtime/lib/pickerColor.ts`.
- The "no background" X icon comes back when the background opacity is set to 0.
- Custom grid color now starts on blue instead of black, so the hue slider works right away. The hue slider cannot move black, white or gray in any color picker; use the color square for those.
- Help guide: a line on the new slider. New strings are English only until the next exb-i18n-kit sync.

## 4.8.1 (2026-11-24)

- Near Me now follows edits. After a drawing is set as the Near Me location, moving or reshaping that drawing sends the new shape when the edit finishes, so the Near Me buffer and results update on their own. Before, the button had to be clicked again. Selecting a drawing without changing it does nothing.
- Near Me follows the last drawing sent. Deleting that drawing leaves the Near Me location as it was.

## 4.8.0 (2026-11-24)

- Added: **Set as Near Me location** on each drawing in My Drawings (the map pin button). Near Me buffers and searches around that drawing, the same as a feature picked from a popup. Works with points, lines, polygons, rectangles and circles; text labels are skipped. The button only shows when the app has a Near Me widget.
- Near Me has to be on the same page as this widget, have at least one layer to analyze, and search by location (not by the current map area). If it cannot take the drawing, the widget says so. Near Me's own settings still decide the buffer distance and layers.
- Settings: a **Use a drawing as the Near Me location** option under My Drawings. Undefined means on, so existing apps get the button without being reconfigured.
- Help guide: a line on the new button and a troubleshooting line, both shown only when the button is.
- New strings are English only until the next exb-i18n-kit sync.

## 4.7.0 (2026-11-23)

- Changed: the drawing grid (display, spacing, rotation, snapping, placement) is now driven through a hidden Maps SDK `arcgis-grid-controls` component instead of the `GridControls` widget class. Reason: Esri deprecated the widgets in the ArcGIS Maps SDK for JavaScript at version 5.0 and plans to remove them as early as Q1 2027, so anything built on them stops working on an Experience Builder release that ships without them. See [Deprecation: Widgets in ArcGIS Maps SDK for JavaScript](https://support.esri.com/en-us/knowledge-base/deprecation-widgets-in-arcgis-maps-sdk-for-javascript-000040437).
- No change to the Snapping and Grid panel or its settings.

## 4.6.1 (2026-11-17)

- Fix shapefile import when a ZIP holds more than one shapefile. Only the first `.prj` was stripped before parsing, so the other layers were reprojected to WGS84 by shpjs and then projected a second time, landing far from their real location. Every `.prj` is now stripped and matched to its own layer, and layers with different coordinate systems import separately.
- Dependency: proj4 2.22.0 to 2.23.0.

## 4.6.0 (2026-10-08)

- Localization: the widget and its settings panel follow the app language in all 39 Experience Builder locales, including the out-of-the-box Language Switcher widget and the `?locale=` URL parameter. `manifest.json` lists every locale in `translatedLocales`.
- About 640 hardcoded English strings moved into `translations/default.ts` (dialogs, buttons, tooltips, screen-reader labels, status announcements, the custom unit editor in settings). Sentences with values are single ICU messages such as `Delete {name}`, so translators see the whole sentence.
- Locale files are generated with exb-i18n-kit from the translations Esri ships with Experience Builder and the ArcGIS Maps SDK plus Unicode CLDR unit names. Strings Esri does not ship show in English until translated; see `i18n/STATUS.md`.
- Help guide: a tip explains which language the widget uses.
- Fix bug where messages with values showed raw `{placeholders}` when a panel ran without the host widget's translator.

## 4.5.6 (2026-09-18)

- Settings: a **Show help guide** option. Turn it off and the question-mark button and the first-run hint both disappear; the guide itself is untouched. Undefined means on, so apps configured before this release keep their help button.

## 4.5.5 (2026-09-18)

- Security: the beacon's session id now falls back to `crypto.getRandomValues` and then to a clock value instead of `Math.random`, which CodeQL flags as insecure randomness (shared beacon 1.1.1). The id only groups one page load's events; it is never a secret or a credential.
- Build: `tsconfig.json` is `jsx: react-jsx` with `jsxImportSource: @emotion/react`, matching the Experience Builder client. ts-loader reads the widget tsconfig, and the previous classic `jsx: react` setting made the settings panel and runtime fail with "Cannot convert undefined or null to object" after a full rebuild. No functional change.

## 4.5.4 (2026-09-18)

- Added: anonymous usage and error telemetry (shared beacon module; off unless the portal publishes an exb-beacon-sink table; telemetry: false in config disables it).

## 4.5.3 (2026-09-17)

- Packaging: `src/declarations.d.ts` now ships only the `*.svg`, `*.css` and `require` declarations. The `jszip`, `geojson`, `@mapbox/shp-write` and `shpjs` blocks moved to the editor-only `src/vendor-shims.d.ts`, which the release zip leaves out, because ambient declarations of real packages shadow the `@types` of neighbouring widgets (reported on 4.5.2).

## Earlier releases

See the GitHub releases page and the changelog section of the README.
