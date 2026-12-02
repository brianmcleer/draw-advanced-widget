// Use a drawing as the search location of Esri's Near Me widget.
//
// Near Me's "Set location" data action only takes records that belong to a feature
// layer data source with a geometry type (it looks the data source up by id to read
// that type). Drawings have no data source, so this module makes one small in-memory
// data source per geometry type, the first time it is needed. They are not saved in
// the app config. Used by the Draw tab button and by the button on each drawing in
// My Drawings, so both behave the same.
import { DataSourceManager, DataActionManager, DataLevel, DataSourceTypes, Immutable, getAppStore } from 'jimu-core'
import type { DataRecordSet } from 'jimu-core'
import Graphic from 'esri/Graphic'
import Polygon from 'esri/geometry/Polygon'

type Kind = 'point' | 'multipoint' | 'polyline' | 'polygon'

// Cache of Near Me widget ids, keyed on the app config's widgets object (changes only when the app config does)
let idsFor: any = null
let ids: string[] = []

/** Ids of the Near Me widgets in this app. Empty when the app has none. */
export const getNearMeWidgetIds = (): string[] => {
  try {
    const widgets = getAppStore().getState()?.appConfig?.widgets || {}
    if (widgets === idsFor) return ids
    idsFor = widgets
    ids = Object.keys(widgets).filter((id) => {
      const w = widgets[id]
      return !!w && (w.manifest?.name === 'near-me' || String(w.uri || '').indexOf('/near-me/') >= 0)
    })
    return ids
  } catch (_) {
    return []
  }
}

export const appHasNearMe = (): boolean => getNearMeWidgetIds().length > 0

const isLocationGeometry = (geometry: any): boolean => {
  const type = geometry?.type
  return type === 'point' || type === 'multipoint' || type === 'polyline' || type === 'polygon' || type === 'extent'
}

/** True when this drawing can be a location: it has a geometry and is not a text label. */
export const canBeNearMeLocation = (graphic: any): boolean => {
  if (!graphic?.geometry) return false
  if (graphic.symbol?.type === 'text') return false
  return isLocationGeometry(graphic.geometry)
}

const getDrawingDataSource = async (widgetId: string, kind: Kind, label: string): Promise<any> => {
  const id = `${widgetId}-drawing-${kind}`
  const manager = DataSourceManager.getInstance()
  const existing = manager.getDataSource(id)
  if (existing) return existing
  const geometryType = kind === 'point'
    ? 'esriGeometryPoint'
    : kind === 'multipoint'
      ? 'esriGeometryMultipoint'
      : kind === 'polyline' ? 'esriGeometryPolyline' : 'esriGeometryPolygon'
  const dataSourceJson = Immutable({
    id,
    type: (DataSourceTypes && DataSourceTypes.FeatureLayer) || 'FEATURE_LAYER',
    label,
    geometryType,
    isDataInDataSourceInstance: true,
    schema: {
      idField: 'OBJECTID',
      fields: {
        OBJECTID: { jimuName: 'OBJECTID', name: 'OBJECTID', alias: 'OBJECTID', type: 'NUMBER', esriType: 'esriFieldTypeOID' },
        name: { jimuName: 'name', name: 'name', alias: 'Name', type: 'STRING', esriType: 'esriFieldTypeString' }
      }
    }
  })
  return manager.createDataSource({ id, dataSourceJson })
}

// The drawing Near Me is currently using, per Draw widget, so an edit to it can be passed along.
// geometryKey is the geometry as it was sent; it tells a real edit from a plain select and deselect.
interface Sent { uniqueId: string | null, graphic: any, geometryKey: string }
const sentByWidget: { [widgetId: string]: Sent | null } = {}
const busyByWidget: { [widgetId: string]: boolean } = {}

const geometryKey = (geometry: any): string => {
  try { return JSON.stringify(geometry.toJSON()) } catch (_) { return '' }
}

/**
 * Hands one geometry to the Near Me widget as its search location, through Near Me's own
 * "Set location" data action. Going through the data action manager means the builder's data
 * action settings are respected and Near Me opens itself if it sits in a widget controller.
 * Pass sourceGraphic when the geometry is that one drawing's own shape, so later edits to the
 * drawing can be followed. Returns 'sent', or 'not-ready' when Near Me has no action that can
 * take it. Throws on failure.
 */
export const sendToNearMe = async (
  widgetId: string, sourceGeometry: any, name: string, dataSourceLabel: string, sourceGraphic?: any
): Promise<'sent' | 'not-ready'> => {
  if (!widgetId || !isLocationGeometry(sourceGeometry)) throw new Error('Nothing to send')

  // A copy, so the record never touches the graphic that is drawn on the map
  let geometry: any = sourceGeometry
  if (geometry.type === 'extent') {
    geometry = Polygon.fromExtent(geometry)
  } else if (typeof geometry.clone === 'function') {
    geometry = geometry.clone()
  }

  const dataSource = await getDrawingDataSource(widgetId, geometry.type as Kind, dataSourceLabel)
  if (!dataSource) throw new Error('No data source')

  const feature = new Graphic({ geometry, attributes: { OBJECTID: 1, name } })
  const record = dataSource.buildRecord(feature)
  dataSource.setSourceRecords([record])

  // Typed as DataRecordSet so 'selected' stays the literal jimu expects, not a plain string
  const dataSets: DataRecordSet[] = [{ dataSource, records: [record], name, label: name, type: 'selected' }]
  const level = DataLevel.Records
  const actionManager = DataActionManager.getInstance()
  const nearMeIds = getNearMeWidgetIds()
  const findActions = async (): Promise<any[]> => {
    const supported = await actionManager.getSupportedActions(widgetId, dataSets, level)
    return ((supported && supported.locate) || []).filter((a: any) => a && nearMeIds.indexOf(a.widgetId) >= 0)
  }

  let actions = await findActions()
  if (actions.length === 0) {
    // Near Me's action may not be registered yet if Near Me has never been loaded; register it and look again
    const registered = actionManager.getActions() || []
    const missing = nearMeIds.filter(id => !registered.some((a: any) => a && a.widgetId === id))
    if (missing.length > 0) {
      const widgets = getAppStore().getState()?.appConfig?.widgets || {}
      await Promise.all(missing.map(id => Promise.resolve(actionManager.registerWidgetActions(widgets[id])).catch((): any => null)))
      actions = await findActions()
    }
  }
  if (actions.length === 0) return 'not-ready'

  await actionManager.executeDataAction(actions[0], dataSets, level, widgetId)
  sentByWidget[widgetId] = sourceGraphic
    ? { uniqueId: sourceGraphic.attributes?.uniqueId || null, graphic: sourceGraphic, geometryKey: geometryKey(sourceGraphic.geometry) }
    : null
  return 'sent'
}

/**
 * Call when an edit on the map finishes. If one of the edited graphics is the drawing Near Me
 * is using and its shape really changed, the new shape is sent so Near Me's buffer and results
 * follow the edit. Quiet on purpose: Near Me redrawing is the feedback.
 */
export const refreshNearMeAfterEdit = async (
  widgetId: string, graphics: any[], nameOf: (graphic: any) => string, dataSourceLabel: string
): Promise<void> => {
  const sent = sentByWidget[widgetId]
  if (!sent || busyByWidget[widgetId] || !appHasNearMe()) return
  const graphic = (graphics || []).find((g: any) =>
    g === sent.graphic || (!!sent.uniqueId && g?.attributes?.uniqueId === sent.uniqueId))
  if (!graphic || !canBeNearMeLocation(graphic)) return
  if (geometryKey(graphic.geometry) === sent.geometryKey) return

  busyByWidget[widgetId] = true
  try {
    const result = await sendToNearMe(widgetId, graphic.geometry, nameOf(graphic), dataSourceLabel, graphic)
    if (result === 'not-ready') sentByWidget[widgetId] = null // Near Me can no longer take it; stop following
  } catch (error) {
    console.warn('Could not update the Near Me location after an edit:', error)
  } finally {
    busyByWidget[widgetId] = false
  }
}
