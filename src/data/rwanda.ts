export type PlaceCategory = "Wildlife" | "Forest" | "Lake" | "Culture" | "Memorial" | "Nature" | "Hiking" | "Arts"

export type Province = {
  iso: string
  name: string
  capital: string
  districts: string[]
  blurb: string
}

export type Attraction = {
  id: string
  name: string
  province: string
  category: PlaceCategory
  summary: string
}

export const PROVINCES: Province[] = [
  {
    iso: "RW-01",
    name: "Kigali City",
    capital: "Kigali",
    districts: ["Gasabo", "Kicukiro", "Nyarugenge"],
    blurb: "The capital province, set on ridges in the center of the country.",
  },
  {
    iso: "RW-03",
    name: "Northern Province",
    capital: "Musanze",
    districts: ["Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo"],
    blurb: "Volcanoes, high lakes, and the gateway to Volcanoes National Park.",
  },
  {
    iso: "RW-05",
    name: "Southern Province",
    capital: "Nyanza",
    districts: ["Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango"],
    blurb: "The royal capital at Nyanza, the university town of Huye, and the edge of Nyungwe forest.",
  },
  {
    iso: "RW-02",
    name: "Eastern Province",
    capital: "Rwamagana",
    districts: ["Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana"],
    blurb: "The widest province: savanna, the Akagera park, and lakes along the eastern border.",
  },
  {
    iso: "RW-04",
    name: "Western Province",
    capital: "Karongi",
    districts: ["Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro"],
    blurb: "Lake Kivu and the Congo-Nile ridge, from Rubavu in the north to Rusizi in the south.",
  },
]

export const ATTRACTIONS: Attraction[] = [
  {
    id: "volcanoes",
    name: "Volcanoes National Park",
    province: "RW-03",
    category: "Wildlife",
    summary: "Mountain gorillas and the Virunga volcanoes. Most visits start from Musanze.",
  },
  {
    id: "akagera",
    name: "Akagera National Park",
    province: "RW-02",
    category: "Wildlife",
    summary: "Savanna along the Tanzanian border, with lakes in the Akagera wetlands.",
  },
  {
    id: "nyungwe",
    name: "Nyungwe National Park",
    province: "RW-04",
    category: "Forest",
    summary: "Montane rainforest and a canopy walk. The park also crosses into Southern Province.",
  },
  {
    id: "kivu",
    name: "Lake Kivu",
    province: "RW-04",
    category: "Lake",
    summary: "One of the African Great Lakes, along Rubavu, Karongi, and Rusizi.",
  },
  {
    id: "nyanza",
    name: "King's Palace, Nyanza",
    province: "RW-05",
    category: "Culture",
    summary: "A reconstructed royal residence of the mwami, in the Southern provincial capital.",
  },
  {
    id: "gisozi",
    name: "Kigali Genocide Memorial",
    province: "RW-01",
    category: "Memorial",
    summary: "The Gisozi memorial in Gasabo: a museum, archive, and burial ground.",
  },
  {
    id: "huye",
    name: "Ethnographic Museum, Huye",
    province: "RW-05",
    category: "Culture",
    summary: "The national ethnographic collection, in the former Butare.",
  },
  {
    id: "muhazi",
    name: "Lake Muhazi",
    province: "RW-02",
    category: "Lake",
    summary: "A long lake just east of Kigali, reached from Rwamagana and Gatsibo.",
  },
  {
    id: "caves",
    name: "Musanze Caves",
    province: "RW-03",
    category: "Nature",
    summary: "Lava tubes on the volcanic plain north of Musanze.",
  },
  {
    id: "trail",
    name: "Congo-Nile Trail",
    province: "RW-04",
    category: "Hiking",
    summary: "A ridge route between Lake Kivu and the divide of the Congo and Nile basins.",
  },
  {
    id: "inema",
    name: "Inema Arts Center",
    province: "RW-01",
    category: "Arts",
    summary: "Working studios in Kacyiru, in Gasabo district.",
  },
  {
    id: "twins",
    name: "Lakes Burera and Ruhondo",
    province: "RW-03",
    category: "Nature",
    summary: "Twin lakes under the volcanoes, split by a narrow ridge of land.",
  },
]

export const PLACE_CATEGORIES: PlaceCategory[] = [
  "Wildlife",
  "Forest",
  "Lake",
  "Culture",
  "Memorial",
  "Nature",
  "Hiking",
  "Arts",
]

export function provinceByIso(iso: string): Province | undefined {
  return PROVINCES.find((province) => province.iso === iso)
}

export const REMOTE_BOUNDARY_URL =
  "https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09592ced973a3448cf66b6100b741b64c0d/releaseData/gbOpen/RWA/ADM1/geoBoundaries-RWA-ADM1_simplified.geojson"

export const LOCAL_BOUNDARY_URL = "/geo/rwanda-adm1.geojson"
