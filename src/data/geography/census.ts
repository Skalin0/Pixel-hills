// Population of each district at the 2002, 2012, and 2022 censuses (the last on 15 August 2022).
// Source: National Institute of Statistics of Rwanda census results, as tabulated by citypopulation.de.
// Area is measured from the geoBoundaries district outlines (CC BY 4.0) and includes lake water inside a district.
import type { ProvinceId } from '../rwanda'

export interface DistrictCensus {
  name: string
  province: ProvinceId
  pop2002: number
  pop2012: number
  pop2022: number
  areaKm2: number
}

export const NATIONAL_POPULATION = {
  pop2002: 8_128_553,
  pop2012: 10_515_973,
  pop2022: 13_246_394,
  urban2022: 3_701_245,
  rural2022: 9_545_149,
  under15In2022: 4_956_613,
}

export const districtCensus: DistrictCensus[] = [
  { name: 'Bugesera', province: 'eastern', pop2002: 266775, pop2012: 361914, pop2022: 551103, areaKm2: 1299.2 },
  { name: 'Gatsibo', province: 'eastern', pop2002: 283456, pop2012: 433020, pop2022: 551164, areaKm2: 1591.3 },
  { name: 'Kayonza', province: 'eastern', pop2002: 209723, pop2012: 344157, pop2022: 457156, areaKm2: 1940.6 },
  { name: 'Kirehe', province: 'eastern', pop2002: 229468, pop2012: 340368, pop2022: 460860, areaKm2: 1194.0 },
  { name: 'Ngoma', province: 'eastern', pop2002: 235109, pop2012: 336928, pop2022: 404048, areaKm2: 872.5 },
  { name: 'Nyagatare', province: 'eastern', pop2002: 255104, pop2012: 465855, pop2022: 653861, areaKm2: 1926.7 },
  { name: 'Rwamagana', province: 'eastern', pop2002: 220502, pop2012: 313461, pop2022: 484953, areaKm2: 683.8 },
  { name: 'Gasabo', province: 'kigali', pop2002: 320516, pop2012: 529561, pop2022: 879505, areaKm2: 431.2 },
  { name: 'Kicukiro', province: 'kigali', pop2002: 207819, pop2012: 318564, pop2022: 491731, areaKm2: 167.8 },
  { name: 'Nyarugenge', province: 'kigali', pop2002: 236990, pop2012: 284561, pop2022: 374319, areaKm2: 133.1 },
  { name: 'Burera', province: 'northern', pop2002: 320759, pop2012: 336582, pop2022: 387729, areaKm2: 648.1 },
  { name: 'Gakenke', province: 'northern', pop2002: 322043, pop2012: 338234, pop2022: 365292, areaKm2: 707.1 },
  { name: 'Gicumbi', province: 'northern', pop2002: 359716, pop2012: 395606, pop2022: 448824, areaKm2: 832.3 },
  { name: 'Musanze', province: 'northern', pop2002: 307078, pop2012: 368267, pop2022: 476522, areaKm2: 529.8 },
  { name: 'Rulindo', province: 'northern', pop2002: 251266, pop2012: 287681, pop2022: 360144, areaKm2: 569.9 },
  { name: 'Karongi', province: 'western', pop2002: 278944, pop2012: 331808, pop2022: 373869, areaKm2: 993.5 },
  { name: 'Ngororero', province: 'western', pop2002: 282249, pop2012: 333713, pop2022: 367955, areaKm2: 679.5 },
  { name: 'Nyabihu', province: 'western', pop2002: 268367, pop2012: 294740, pop2022: 319047, areaKm2: 540.2 },
  { name: 'Nyamasheke', province: 'western', pop2002: 325032, pop2012: 381804, pop2022: 434221, areaKm2: 1176.4 },
  { name: 'Rubavu', province: 'western', pop2002: 292653, pop2012: 403662, pop2022: 546683, areaKm2: 388.0 },
  { name: 'Rusizi', province: 'western', pop2002: 331950, pop2012: 400858, pop2022: 485529, areaKm2: 964.5 },
  { name: 'Rutsiro', province: 'western', pop2002: 264360, pop2012: 324654, pop2022: 369180, areaKm2: 1166.0 },
  { name: 'Gisagara', province: 'southern', pop2002: 262128, pop2012: 322506, pop2022: 397051, areaKm2: 683.1 },
  { name: 'Huye', province: 'southern', pop2002: 265446, pop2012: 328398, pop2022: 381900, areaKm2: 583.7 },
  { name: 'Kamonyi', province: 'southern', pop2002: 261336, pop2012: 340501, pop2022: 450849, areaKm2: 662.8 },
  { name: 'Muhanga', province: 'southern', pop2002: 287219, pop2012: 319141, pop2022: 358433, areaKm2: 649.5 },
  { name: 'Nyamagabe', province: 'southern', pop2002: 280007, pop2012: 341491, pop2022: 371501, areaKm2: 1095.9 },
  { name: 'Nyanza', province: 'southern', pop2002: 225209, pop2012: 323719, pop2022: 365718, areaKm2: 674.9 },
  { name: 'Nyaruguru', province: 'southern', pop2002: 231496, pop2012: 294334, pop2022: 318126, areaKm2: 1015.7 },
  { name: 'Ruhango', province: 'southern', pop2002: 245833, pop2012: 319885, pop2022: 359121, areaKm2: 628.7 },
]
