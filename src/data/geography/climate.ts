// Monthly climate normals for six Rwandan weather stations.
// NOAA publishes the WMO 1991–2020 normals. Butare's figures are the WMO 1961–1990 normals.
// Kamembe has no published temperature normals, and Butare has no rain-day counts.
// Station heights are read from the elevation grid, so they are approximate.

export interface ClimateStation {
  id: string
  name: string
  district: string
  lon: number
  lat: number
  elevationM: number
  period: string
  source: string
  /** Mean daily maximum in °C, January to December. */
  tmax: number[] | null
  /** Mean daily minimum in °C, January to December. */
  tmin: number[] | null
  /** Mean rainfall in mm, January to December. */
  rainMm: number[]
  /** Days with at least 1 mm of rain, January to December. */
  rainDays: number[] | null
}

export const climateStations: ClimateStation[] = [
  {
    id: 'kigali',
    name: 'Kigali Airport',
    district: 'Gasabo',
    lon: 30.1395,
    lat: -1.9686,
    elevationM: 1450,
    period: '1991–2020',
    source: 'NOAA (WMO climate normals)',
    tmax: [27.5, 27.8, 27.1, 26.4, 26.3, 26.7, 27.4, 28.2, 28.2, 27.4, 26.3, 26.8],
    tmin: [16.2, 16.3, 16.2, 16.5, 16.6, 16, 15.4, 16.4, 16.4, 16.3, 16.1, 16.2],
    rainMm: [84.2, 83.9, 129.1, 135.5, 88.7, 20.3, 10.2, 30.2, 64.8, 108.8, 121.2, 76.4],
    rainDays: [8.5, 7.8, 12.9, 14.4, 9.8, 2.3, 0.9, 3.6, 7.9, 12.5, 13.6, 9.9],
  },
  {
    id: 'gisenyi',
    name: 'Gisenyi (Rubavu)',
    district: 'Rubavu',
    lon: 29.259,
    lat: -1.677,
    elevationM: 1550,
    period: '1991–2020',
    source: 'NOAA (WMO climate normals)',
    tmax: [24.7, 24.9, 24.7, 24.6, 24.3, 24, 24.4, 25, 25.2, 24.7, 24.2, 24.4],
    tmin: [15.1, 15.2, 15.6, 15.6, 15.4, 14.7, 14.1, 14.6, 14.9, 15, 14.7, 14.9],
    rainMm: [93, 82.3, 140.5, 129.2, 91.9, 67.8, 21.4, 84.9, 115.6, 142.2, 154.5, 109],
    rainDays: [12.7, 12.2, 17.8, 17.4, 11.7, 5.1, 2.1, 6.7, 14, 17.7, 20.1, 16.8],
  },
  {
    id: 'ruhengeri',
    name: 'Ruhengeri (Musanze)',
    district: 'Musanze',
    lon: 29.633,
    lat: -1.5,
    elevationM: 1870,
    period: '1991–2020',
    source: 'NOAA (WMO climate normals)',
    tmax: [24.5, 24.6, 24.1, 23.5, 23, 23.3, 23.9, 24.4, 24.8, 24, 23.2, 23.7],
    tmin: [11.8, 12, 12, 12.7, 12.9, 11.9, 11.6, 12.2, 12.2, 12.1, 11.7, 11.1],
    rainMm: [95.6, 99, 145.9, 202.4, 140.9, 56.8, 13.3, 49.4, 123.8, 179.7, 170.2, 102.2],
    rainDays: [11.2, 11.9, 18.4, 20.8, 16.3, 4.9, 1.5, 4.9, 16, 22.3, 21.2, 14.2],
  },
  {
    id: 'nyagatare',
    name: 'Nyagatare',
    district: 'Nyagatare',
    lon: 30.325,
    lat: -1.293,
    elevationM: 1340,
    period: '1991–2020',
    source: 'NOAA (WMO climate normals)',
    tmax: [27.9, 28.4, 27.3, 26.7, 26.5, 27.4, 27.9, 28.4, 28.5, 27.1, 26.5, 27.5],
    tmin: [14.9, 15.4, 15.5, 15.9, 15.5, 14.3, 13.7, 15, 15.8, 15.9, 15.6, 15.2],
    rainMm: [42.8, 59, 121.8, 105.9, 137.8, 28.3, 5.4, 29.1, 75.7, 121.5, 107.7, 72.2],
    rainDays: [4.1, 8.2, 11.4, 14.4, 9.8, 2, 0.8, 4, 8.9, 12.3, 18.2, 10.3],
  },
  {
    id: 'kamembe',
    name: 'Kamembe (Rusizi)',
    district: 'Rusizi',
    lon: 28.908,
    lat: -2.462,
    elevationM: 1580,
    period: '1991–2020',
    source: 'NOAA (WMO climate normals)',
    tmax: null,
    tmin: null,
    rainMm: [143.6, 128.8, 164.8, 141.3, 95.2, 33.8, 14.8, 35.2, 108.4, 155.4, 161.3, 144.4],
    rainDays: [17.6, 14.4, 18.4, 17.4, 11.7, 3.2, 1.3, 4.2, 13.5, 19.7, 21.2, 18.5],
  },
  {
    id: 'butare',
    name: 'Butare (Huye)',
    district: 'Huye',
    lon: 29.75,
    lat: -2.6,
    elevationM: 1710,
    period: '1961–1990',
    source: 'World Meteorological Organization',
    tmax: [24.6, 24.9, 24.8, 24.1, 23.9, 24.5, 25.1, 26.2, 26, 25.2, 24.1, 24.1],
    tmin: [14.4, 14.5, 14.7, 14.8, 14.9, 14.1, 13.9, 14.7, 14.5, 14.4, 14.1, 14.3],
    rainMm: [114.4, 105.8, 131.2, 215.2, 126.8, 31.6, 7.7, 36.3, 84.3, 123.2, 148.9, 118.3],
    rainDays: null,
  },
]

/** Rwanda's four seasons, by month index (0 is January). The edges shift a little from year to year. */
export const SEASONS = [
  { id: 'urugaryi', months: [0, 1], name: 'Short dry season', nameRw: 'Urugaryi' },
  { id: 'itumba', months: [2, 3, 4], name: 'Long rains', nameRw: 'Itumba' },
  { id: 'icyi', months: [5, 6, 7], name: 'Long dry season', nameRw: 'Icyi' },
  { id: 'umuhindo', months: [8, 9, 10, 11], name: 'Short rains', nameRw: 'Umuhindo' },
] as const
