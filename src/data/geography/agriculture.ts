// Crop production by district, in tonnes, for Season A 2026 (September 2025 to February 2026).
// Source: NISR Seasonal Agricultural Survey 2026, Season A, Table 15. Rice is paddy rice.
// Tea is an export crop and is not in that survey, so tea is shown by factory location from NAEB's list.

export const CROPS = ['maize', 'rice', 'cassava', 'sweetPotato', 'irishPotato', 'banana', 'beans', 'sorghum', 'wheat'] as const
export type Crop = (typeof CROPS)[number]

export const SAS_SEASON = 'Season A 2026'

export const nationalProduction: Record<Crop, number> = {
  maize: 488622,
  rice: 71080,
  cassava: 569110,
  sweetPotato: 675768,
  irishPotato: 491564,
  banana: 1331143,
  beans: 229396,
  sorghum: 50065,
  wheat: 3051,
}

export const districtProduction: Record<string, Record<Crop, number>> = {
  Bugesera: { maize: 18286, rice: 6555, cassava: 31413, sweetPotato: 23126, irishPotato: 964, banana: 50695, beans: 6627, sorghum: 3603, wheat: 0 },
  Gatsibo: { maize: 40155, rice: 6940, cassava: 14545, sweetPotato: 18763, irishPotato: 14001, banana: 142118, beans: 14686, sorghum: 5047, wheat: 0 },
  Kayonza: { maize: 33611, rice: 5027, cassava: 37242, sweetPotato: 10627, irishPotato: 8575, banana: 71837, beans: 9438, sorghum: 6617, wheat: 37 },
  Kirehe: { maize: 58450, rice: 4751, cassava: 27290, sweetPotato: 8593, irishPotato: 9018, banana: 117226, beans: 12242, sorghum: 3255, wheat: 0 },
  Ngoma: { maize: 30471, rice: 4005, cassava: 36278, sweetPotato: 13042, irishPotato: 7403, banana: 101460, beans: 10839, sorghum: 1128, wheat: 0 },
  Nyagatare: { maize: 90252, rice: 8830, cassava: 11946, sweetPotato: 8336, irishPotato: 4458, banana: 82039, beans: 11215, sorghum: 21753, wheat: 52 },
  Rwamagana: { maize: 17311, rice: 1991, cassava: 13466, sweetPotato: 15993, irishPotato: 6956, banana: 79190, beans: 8181, sorghum: 0, wheat: 0 },
  Gasabo: { maize: 5351, rice: 1284, cassava: 11975, sweetPotato: 8155, irishPotato: 3025, banana: 24815, beans: 4440, sorghum: 0, wheat: 0 },
  Kicukiro: { maize: 1816, rice: 380, cassava: 494, sweetPotato: 3882, irishPotato: 0, banana: 6067, beans: 746, sorghum: 0, wheat: 0 },
  Nyarugenge: { maize: 870, rice: 0, cassava: 2498, sweetPotato: 1940, irishPotato: 142, banana: 8428, beans: 851, sorghum: 0, wheat: 0 },
  Burera: { maize: 18838, rice: 0, cassava: 828, sweetPotato: 38603, irishPotato: 47706, banana: 8410, beans: 8979, sorghum: 2802, wheat: 991 },
  Gakenke: { maize: 14352, rice: 59, cassava: 15390, sweetPotato: 54467, irishPotato: 7416, banana: 68912, beans: 8450, sorghum: 0, wheat: 65 },
  Gicumbi: { maize: 8095, rice: 0, cassava: 9156, sweetPotato: 71244, irishPotato: 35904, banana: 26466, beans: 12700, sorghum: 495, wheat: 502 },
  Musanze: { maize: 10850, rice: 0, cassava: 147, sweetPotato: 15871, irishPotato: 62509, banana: 9896, beans: 9332, sorghum: 2783, wheat: 917 },
  Rulindo: { maize: 10028, rice: 63, cassava: 7813, sweetPotato: 24245, irishPotato: 9781, banana: 27061, beans: 6629, sorghum: 0, wheat: 30 },
  Karongi: { maize: 10796, rice: 0, cassava: 9465, sweetPotato: 44430, irishPotato: 4874, banana: 54992, beans: 6546, sorghum: 31, wheat: 0 },
  Ngororero: { maize: 4822, rice: 0, cassava: 18238, sweetPotato: 42920, irishPotato: 9987, banana: 35715, beans: 10603, sorghum: 274, wheat: 114 },
  Nyabihu: { maize: 5335, rice: 0, cassava: 2260, sweetPotato: 17882, irishPotato: 109107, banana: 4935, beans: 9112, sorghum: 334, wheat: 250 },
  Nyamasheke: { maize: 9703, rice: 1720, cassava: 38177, sweetPotato: 17605, irishPotato: 680, banana: 26452, beans: 5812, sorghum: 11, wheat: 0 },
  Rubavu: { maize: 4131, rice: 0, cassava: 0, sweetPotato: 6956, irishPotato: 76867, banana: 12382, beans: 5410, sorghum: 28, wheat: 0 },
  Rusizi: { maize: 15207, rice: 7120, cassava: 13619, sweetPotato: 10594, irishPotato: 1593, banana: 26937, beans: 9020, sorghum: 311, wheat: 0 },
  Rutsiro: { maize: 9130, rice: 0, cassava: 2772, sweetPotato: 20404, irishPotato: 23030, banana: 32174, beans: 3725, sorghum: 17, wheat: 0 },
  Gisagara: { maize: 13835, rice: 11163, cassava: 16345, sweetPotato: 15991, irishPotato: 848, banana: 36339, beans: 9629, sorghum: 811, wheat: 0 },
  Huye: { maize: 8029, rice: 3790, cassava: 16725, sweetPotato: 21290, irishPotato: 1804, banana: 27233, beans: 8114, sorghum: 0, wheat: 0 },
  Kamonyi: { maize: 10786, rice: 993, cassava: 37411, sweetPotato: 14214, irishPotato: 1824, banana: 52176, beans: 5734, sorghum: 18, wheat: 0 },
  Muhanga: { maize: 4531, rice: 470, cassava: 29609, sweetPotato: 30551, irishPotato: 1543, banana: 83423, beans: 4085, sorghum: 0, wheat: 0 },
  Nyamagabe: { maize: 8273, rice: 109, cassava: 13377, sweetPotato: 52017, irishPotato: 23949, banana: 29222, beans: 7586, sorghum: 0, wheat: 0 },
  Nyanza: { maize: 11863, rice: 1140, cassava: 62568, sweetPotato: 8620, irishPotato: 1828, banana: 31282, beans: 8011, sorghum: 606, wheat: 0 },
  Nyaruguru: { maize: 7877, rice: 155, cassava: 12896, sweetPotato: 41155, irishPotato: 15202, banana: 19272, beans: 5755, sorghum: 65, wheat: 93 },
  Ruhango: { maize: 5565, rice: 4534, cassava: 75168, sweetPotato: 14256, irishPotato: 571, banana: 33988, beans: 4897, sorghum: 78, wheat: 0 },
}

/** Tea factories listed by the National Agricultural Export Development Board, with their district. */
export const teaFactories: Array<{ name: string; district: string }> = [
  { name: 'Rubaya', district: 'Nyabihu' },
  { name: 'Nyabihu', district: 'Nyabihu' },
  { name: 'Kitabi', district: 'Nyamagabe' },
  { name: 'Mushubi', district: 'Nyamagabe' },
  { name: 'Mata', district: 'Nyaruguru' },
  { name: 'Nshili-Kivu', district: 'Nyaruguru' },
  { name: 'Kibeho', district: 'Nyaruguru' },
  { name: 'Gisakura', district: 'Nyamasheke' },
  { name: 'Gatare', district: 'Nyamasheke' },
  { name: 'Cyato', district: 'Nyamasheke' },
  { name: 'Rutsiro', district: 'Rutsiro' },
  { name: 'Gisovu', district: 'Karongi' },
  { name: 'Karongi', district: 'Karongi' },
  { name: 'Pfunda', district: 'Rubavu' },
  { name: 'Mulindi', district: 'Gicumbi' },
  { name: 'Shagasha', district: 'Rusizi' },
  { name: 'Sorwathe', district: 'Rulindo' },
]

/** Rwanda's three farming seasons. Season C is mostly in valley marshlands. */
export const FARMING_SEASONS = [
  { id: 'A', from: 'September', to: 'February' },
  { id: 'B', from: 'March', to: 'July' },
  { id: 'C', from: 'July', to: 'September' },
] as const
