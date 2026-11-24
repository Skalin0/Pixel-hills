// Places used to label the geography maps and to name the nearest place to a point.
// Town and summit coordinates are approximate (to about 0.01°). Latitudes south of the equator are negative.
// Lake Kivu, Nyungwe and Akagera are label points near the middle of the lake, forest and park, not exact sites.

export type PlaceKind = 'town' | 'peak' | 'lake' | 'park'

export interface Place {
  id: string
  name: string
  nameRw: string
  lon: number
  lat: number
  kind: PlaceKind
  /** False for places across the border, such as Goma. */
  inRwanda: boolean
}

export const places: Place[] = [
  { id: 'kigali', name: 'Kigali', nameRw: 'Kigali', lon: 30.06, lat: -1.95, kind: 'town', inRwanda: true },
  { id: 'musanze', name: 'Musanze', nameRw: 'Musanze', lon: 29.63, lat: -1.5, kind: 'town', inRwanda: true },
  { id: 'rubavu', name: 'Rubavu', nameRw: 'Rubavu', lon: 29.26, lat: -1.7, kind: 'town', inRwanda: true },
  { id: 'huye', name: 'Huye', nameRw: 'Huye', lon: 29.74, lat: -2.6, kind: 'town', inRwanda: true },
  { id: 'nyagatare', name: 'Nyagatare', nameRw: 'Nyagatare', lon: 30.33, lat: -1.3, kind: 'town', inRwanda: true },
  { id: 'rusizi', name: 'Rusizi', nameRw: 'Rusizi', lon: 28.91, lat: -2.48, kind: 'town', inRwanda: true },
  { id: 'karongi', name: 'Karongi', nameRw: 'Karongi', lon: 29.35, lat: -2.06, kind: 'town', inRwanda: true },
  { id: 'kayonza', name: 'Kayonza', nameRw: 'Kayonza', lon: 30.51, lat: -1.9, kind: 'town', inRwanda: true },
  { id: 'goma', name: 'Goma', nameRw: 'Goma', lon: 29.23, lat: -1.68, kind: 'town', inRwanda: false },
  { id: 'karisimbi', name: 'Karisimbi', nameRw: 'Karisimbi', lon: 29.45, lat: -1.51, kind: 'peak', inRwanda: true },
  { id: 'bisoke', name: 'Bisoke', nameRw: 'Bisoke', lon: 29.49, lat: -1.46, kind: 'peak', inRwanda: true },
  { id: 'muhabura', name: 'Muhabura', nameRw: 'Muhabura', lon: 29.68, lat: -1.38, kind: 'peak', inRwanda: true },
  { id: 'kivu', name: 'Lake Kivu', nameRw: 'Ikiyaga cya Kivu', lon: 29.15, lat: -2.0, kind: 'lake', inRwanda: false },
  { id: 'nyungwe', name: 'Nyungwe', nameRw: 'Nyungwe', lon: 29.25, lat: -2.47, kind: 'park', inRwanda: true },
  { id: 'akagera', name: 'Akagera', nameRw: 'Akagera', lon: 30.65, lat: -1.78, kind: 'park', inRwanda: true },
]

export function placeById(id: string): Place {
  const place = places.find((item) => item.id === id)
  if (!place) throw new Error(`Unknown place ${id}`)
  return place
}
