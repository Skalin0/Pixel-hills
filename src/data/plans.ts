export type LevelId = "foundations" | "intermediate" | "advanced"

export type StudyTrack = {
  id: string
  level: LevelId
  subject: string
  href: string
  duration: string
  outcome: string
  topics: string[]
}

export const LEVELS: { id: LevelId; label: string; blurb: string }[] = [
  {
    id: "foundations",
    label: "Foundations",
    blurb: "First pass. Learn the objects on the bench and the words used for them.",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    blurb: "Connect two ideas: a reaction and its energy, a system and its neighbor, a launch and its numbers.",
  },
  {
    id: "advanced",
    label: "Advanced & complex",
    blurb: "Where the simple model stops. Predicted shells, a poison that hijacks two systems, drag the lab does not simulate.",
  },
]

export const TRACKS: StudyTrack[] = [
  {
    id: "chem-f",
    level: "foundations",
    subject: "Chemistry",
    href: "/chemistry",
    duration: "4 sessions · about 3 hours",
    outcome: "You can find any of the 118 elements, read its shells, and name its category.",
    topics: [
      "18-column layout, including the two f-block rows",
      "Atomic number, mass, and what a bracketed mass number means",
      "Bohr shells as a picture, not as the full story",
      "One combination: sodium and chlorine",
    ],
  },
  {
    id: "chem-i",
    level: "intermediate",
    subject: "Chemistry",
    href: "/chemistry",
    duration: "5 sessions · about 4 hours",
    outcome: "You can balance a curated equation and say whether the combination releases or absorbs heat.",
    topics: [
      "Picking element pairs in the reaction lab",
      "Reading coefficients, not just formulas",
      "Exothermic versus endothermic on the same bench",
      "Why aluminium's oxide coat looks like nothing is happening",
    ],
  },
  {
    id: "chem-a",
    level: "advanced",
    subject: "Chemistry",
    href: "/chemistry",
    duration: "4 sessions · about 4 hours",
    outcome: "You can say where the Bohr picture and the curated list stop being enough.",
    topics: [
      "Chromium and copper shells that skip the simple filling rule",
      "The Haber combination: exothermic, and still slow",
      "N₂ + O₂ as an endothermic combination",
      "Superheavy elements whose shells are predicted",
    ],
  },
  {
    id: "bio-f",
    level: "foundations",
    subject: "Biology",
    href: "/biology",
    duration: "4 sessions · about 3 hours",
    outcome: "You can point to the heart, lungs, brain, spine, and stomach and state one job for each.",
    topics: [
      "Five systems on one front-view figure",
      "Why the heart sits on the anatomical left",
      "A three-step cycle for one organ you choose",
      "Which system a neighbor depends on",
    ],
  },
  {
    id: "bio-i",
    level: "intermediate",
    subject: "Biology",
    href: "/biology",
    duration: "4 sessions · about 3 hours",
    outcome: "You can trace one breath and one swallowed bite across more than one system.",
    topics: [
      "Diaphragm, ribs, trachea, lungs",
      "Esophagus beside the airway",
      "Portal blood from the intestine through the liver",
      "The cord inside the vertebral canal",
    ],
  },
  {
    id: "bio-a",
    level: "advanced",
    subject: "Biology",
    href: "/biology",
    duration: "3 sessions · about 2 hours",
    outcome: "You can explain the carbon-monoxide bridge between blood and breathing.",
    topics: [
      "Hemoglobin's preference for CO over oxygen",
      "Why the blood can look red while tissues starve",
      "Which organs the impact view marks, and why",
      "What this diagram does not show: dose, time, treatment",
    ],
  },
  {
    id: "phys-f",
    level: "foundations",
    subject: "Physics",
    href: "/physics",
    duration: "3 sessions · about 2 hours",
    outcome: "You can launch a projectile and read range, max height, and flight time off the bench.",
    topics: [
      "Angle, speed, and gravity as the three inputs",
      "The path is a parabola only with no drag",
      "Units: meters, seconds, meters per second",
      "What changes when you move the angle through 45°",
    ],
  },
  {
    id: "phys-i",
    level: "intermediate",
    subject: "Physics",
    href: "/physics",
    duration: "3 sessions · about 2 hours",
    outcome: "You can predict, before pressing launch, which change grows the range.",
    topics: [
      "R = v² sin 2θ / g",
      "Why 45° wins on flat ground with no drag",
      "Moon, Mars, Earth, and a high-g preset",
      "A vertical launch: height without range",
    ],
  },
  {
    id: "phys-a",
    level: "advanced",
    subject: "Physics",
    href: "/physics",
    duration: "2 sessions · about 90 minutes",
    outcome: "You can name what this preview leaves out, and why the numbers would change.",
    topics: [
      "Air resistance shortens range and pulls the best angle under 45°",
      "The ground here is flat and level",
      "Circuits, waves, and optics are listed, not simulated",
      "Checking a number by recomputing T = 2 v sin θ / g",
    ],
  },
  {
    id: "geo-f",
    level: "foundations",
    subject: "Geography",
    href: "/geography",
    duration: "3 sessions · about 2 hours",
    outcome: "You can name Rwanda's five provinces and the capital of each.",
    topics: [
      "Kigali City in the center",
      "Northern, Southern, Eastern, Western",
      "District lists as the level under a province",
      "Reading a click on the map back to the panel",
    ],
  },
  {
    id: "geo-i",
    level: "intermediate",
    subject: "Geography",
    href: "/geography",
    duration: "3 sessions · about 2 hours",
    outcome: "You can place a dozen landmarks in the right province and category.",
    topics: [
      "Volcanoes, Akagera, Nyungwe, Lake Kivu",
      "Nyanza palace and the Huye museum",
      "The Gisozi memorial in Gasabo",
      "Filtering the cards by province and by kind of place",
    ],
  },
  {
    id: "geo-a",
    level: "advanced",
    subject: "Geography",
    href: "/geography",
    duration: "2 sessions · about 90 minutes",
    outcome: "You can say what the boundary file is, and what the schematic means when it appears.",
    topics: [
      "geoBoundaries ADM1, CC BY 4.0, fetched when the page opens",
      "Equirectangular projection is enough at Rwanda's scale",
      "Nyungwe straddles a provincial border; the card picks one",
      "The schematic is a fallback, not a survey",
    ],
  },
]
