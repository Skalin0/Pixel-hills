// Rwanda geography data: provinces, their districts, and tourism attractions.

export type ProvinceId = 'kigali' | 'northern' | 'southern' | 'eastern' | 'western'

export type AttractionCategory = 'Wildlife' | 'Nature' | 'Culture' | 'Adventure' | 'City'

export interface Province {
  id: ProvinceId
  name: string
  color: string
  capital: string
  districts: string[]
  about: string
}

export interface Attraction {
  name: string
  province: ProvinceId
  district: string
  category: AttractionCategory
  description: string
  bestFor: string
}

export const provinces: Province[] = [
  {
    id: 'kigali',
    name: 'Kigali City',
    color: '#5eead4',
    capital: 'Kigali',
    districts: ['Nyarugenge', 'Gasabo', 'Kicukiro'],
    about:
      'Rwanda\u2019s clean, green capital and economic heart, known for safety, rolling hills, and a fast-growing arts and food scene.',
  },
  {
    id: 'northern',
    name: 'Northern Province',
    color: '#a78bfa',
    capital: 'Musanze',
    districts: ['Musanze', 'Burera', 'Gakenke', 'Gicumbi', 'Rulindo'],
    about:
      'Home to the Virunga volcanoes and the mountain gorillas, with dramatic peaks, crater lakes, and cool highland air.',
  },
  {
    id: 'southern',
    name: 'Southern Province',
    color: '#f5a524',
    capital: 'Huye',
    districts: ['Huye', 'Nyanza', 'Gisagara', 'Nyaruguru', 'Nyamagabe', 'Ruhango', 'Muhanga', 'Kamonyi'],
    about:
      'The cultural and historical cradle of Rwanda, home to the royal palace, national museums, and the ancient Nyungwe rainforest.',
  },
  {
    id: 'eastern',
    name: 'Eastern Province',
    color: '#f472b6',
    capital: 'Rwamagana',
    districts: ['Rwamagana', 'Nyagatare', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Bugesera'],
    about:
      'Rwanda\u2019s savannah country, with wide plains, lakes, and Akagera National Park \u2014 the place to see the Big Five.',
  },
  {
    id: 'western',
    name: 'Western Province',
    color: '#60a5fa',
    capital: 'Rubavu',
    districts: ['Rubavu', 'Rutsiro', 'Karongi', 'Nyamasheke', 'Rusizi', 'Ngororero', 'Nyabihu'],
    about:
      'Defined by the shores of Lake Kivu and the edge of Nyungwe Forest, with beaches, coffee terraces, and the Congo Nile Trail.',
  },
]

export const attractions: Attraction[] = [
  {
    name: 'Volcanoes National Park',
    province: 'northern',
    district: 'Musanze',
    category: 'Wildlife',
    description:
      'The famous home of endangered mountain gorillas and golden monkeys, set among the Virunga volcanoes. Gorilla trekking here is a bucket-list experience.',
    bestFor: 'Gorilla trekking, volcano hikes',
  },
  {
    name: 'Twin Lakes Burera & Ruhondo',
    province: 'northern',
    district: 'Burera',
    category: 'Nature',
    description:
      'Two serene crater lakes framed by volcanoes and terraced hills, ideal for boat rides and photography away from the crowds.',
    bestFor: 'Boat rides, scenery, photography',
  },
  {
    name: 'Akagera National Park',
    province: 'eastern',
    district: 'Kayonza',
    category: 'Wildlife',
    description:
      'Rwanda\u2019s only Big Five savannah park, with lions, elephants, rhinos, buffalo, leopards, giraffes, and hippo-filled lakes.',
    bestFor: 'Big Five safari, boat safaris',
  },
  {
    name: 'Lake Muhazi',
    province: 'eastern',
    district: 'Rwamagana',
    category: 'Nature',
    description:
      'A long, finger-shaped lake popular for weekend getaways, lakeside dining, kayaking, and birdwatching close to Kigali.',
    bestFor: 'Kayaking, relaxing, birding',
  },
  {
    name: 'Nyungwe National Park',
    province: 'western',
    district: 'Nyamasheke',
    category: 'Adventure',
    description:
      'An ancient montane rainforest with a thrilling canopy walkway suspended above the valley, chimpanzee tracking, and dozens of waterfalls.',
    bestFor: 'Canopy walk, chimp tracking, hiking',
  },
  {
    name: 'Lake Kivu (Rubavu / Gisenyi)',
    province: 'western',
    district: 'Rubavu',
    category: 'Nature',
    description:
      'One of Africa\u2019s Great Lakes, with sandy beaches, calm swimming, hot springs, and boat trips to nearby islands.',
    bestFor: 'Beaches, swimming, boat trips',
  },
  {
    name: 'Congo Nile Trail',
    province: 'western',
    district: 'Karongi',
    category: 'Adventure',
    description:
      'A 227 km hiking and biking route along the shores of Lake Kivu, winding through coffee and tea plantations and fishing villages.',
    bestFor: 'Multi-day hiking & cycling',
  },
  {
    name: 'King\u2019s Palace Museum',
    province: 'southern',
    district: 'Nyanza',
    category: 'Culture',
    description:
      'A reconstruction of the traditional royal residence, where you can meet the long-horned Inyambo royal cattle and hear traditional songs.',
    bestFor: 'History, royal heritage',
  },
  {
    name: 'Ethnographic Museum',
    province: 'southern',
    district: 'Huye',
    category: 'Culture',
    description:
      'One of Africa\u2019s finest ethnographic collections, showcasing Rwandan crafts, tools, clothing, and daily life across seven galleries.',
    bestFor: 'Culture, crafts, history',
  },
  {
    name: 'Kigali Genocide Memorial',
    province: 'kigali',
    district: 'Gasabo',
    category: 'Culture',
    description:
      'A moving memorial and museum honoring the victims of the 1994 genocide against the Tutsi, and a place of reflection and education.',
    bestFor: 'Remembrance, history, education',
  },
  {
    name: 'Kigali City Tour & Kimironko Market',
    province: 'kigali',
    district: 'Nyarugenge',
    category: 'City',
    description:
      'Explore the capital\u2019s hills, art galleries, coffee shops, and the vibrant Kimironko market full of fabrics, crafts, and produce.',
    bestFor: 'Food, shopping, art, city life',
  },
  {
    name: 'Mount Bisoke Hike',
    province: 'northern',
    district: 'Musanze',
    category: 'Adventure',
    description:
      'A day hike up an active volcano to a stunning crater lake at the summit (3,711 m), on the Rwanda\u2013DRC border.',
    bestFor: 'Day hikes, crater lake views',
  },
]

export const attractionCategories: AttractionCategory[] = [
  'Wildlife',
  'Nature',
  'Culture',
  'Adventure',
  'City',
]
