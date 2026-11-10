export type SystemId = "cardiovascular" | "respiratory" | "digestive" | "nervous" | "skeletal"

export type Organ = {
  id: string
  name: string
  system: SystemId
  purpose: string
  cycle: [string, string, string]
  dependsOn: string
}

export const SYSTEMS: { id: SystemId; label: string; summary: string; tint: string }[] = [
  {
    id: "cardiovascular",
    label: "Cardiovascular",
    summary: "The heart and the great vessels move blood between the lungs and the rest of the body.",
    tint: "#9c2f2f",
  },
  {
    id: "respiratory",
    label: "Respiratory",
    summary: "Air is pumped through the trachea into the lungs, where gases trade places with the blood.",
    tint: "#1d6a8a",
  },
  {
    id: "digestive",
    label: "Digestive",
    summary: "Food is swallowed, broken down, and absorbed. The liver sits on that path and on the blood's path.",
    tint: "#c4622d",
  },
  {
    id: "nervous",
    label: "Nervous",
    summary: "The brain and spinal cord decide what the other systems do, and they fail quickly without blood flow.",
    tint: "#6b4ea2",
  },
  {
    id: "skeletal",
    label: "Skeletal",
    summary: "Bone protects the brain, cord, heart, and lungs, and the ribs move on every breath.",
    tint: "#8a7560",
  },
]

export const ORGANS: Organ[] = [
  {
    id: "heart",
    name: "Heart",
    system: "cardiovascular",
    purpose: "Pumps blood through the lungs and then out to the rest of the body.",
    cycle: [
      "The atria fill while the ventricles are relaxed.",
      "The ventricles contract and eject blood into the pulmonary artery and the aorta.",
      "Between beats the coronary arteries feed the heart muscle itself.",
    ],
    dependsOn: "It needs the lungs for oxygenated blood and the brainstem to set the pace.",
  },
  {
    id: "lungs",
    name: "Lungs",
    system: "respiratory",
    purpose: "Exchange oxygen and carbon dioxide between air and blood.",
    cycle: [
      "The diaphragm contracts and the chest expands.",
      "Air flows down the trachea into the alveoli.",
      "Gases diffuse, the diaphragm relaxes, and air leaves.",
    ],
    dependsOn: "The diaphragm and the phrenic nerve drive the pump. The heart delivers the blood being oxygenated.",
  },
  {
    id: "trachea",
    name: "Trachea",
    system: "respiratory",
    purpose: "The open airway from the larynx down to the bronchi.",
    cycle: [
      "Air passes the larynx.",
      "Cartilage rings keep the tube from collapsing.",
      "The tube splits and sends air into each lung.",
    ],
    dependsOn: "Those rings are skeletal cartilage. Without them the airway would shut when you inhale.",
  },
  {
    id: "diaphragm",
    name: "Diaphragm",
    system: "respiratory",
    purpose: "The dome of muscle under the lungs that drives quiet breathing.",
    cycle: [
      "It contracts and flattens.",
      "Chest volume rises and pressure falls, so air enters.",
      "It relaxes, the dome returns, and air is pushed out.",
    ],
    dependsOn: "The phrenic nerve, from the cervical spinal cord, tells it when to move.",
  },
  {
    id: "brain",
    name: "Brain",
    system: "nervous",
    purpose: "Integrates sensation and directs the other systems, including the drive to breathe.",
    cycle: [
      "Sensory signals arrive.",
      "Networks in the cortex and brainstem interpret them.",
      "Motor and autonomic signals leave along the cranial nerves and the spinal cord.",
    ],
    dependsOn: "It needs uninterrupted blood flow. A few minutes without oxygen and the tissue fails.",
  },
  {
    id: "spinal-cord",
    name: "Spinal cord",
    system: "nervous",
    purpose: "Carries signals between the brain and the body, and hosts reflexes on its own.",
    cycle: [
      "Sensory neurons enter by the dorsal roots.",
      "Interneurons connect inside the cord.",
      "Motor neurons leave by the ventral roots.",
    ],
    dependsOn: "The vertebral column is the bone tunnel around it. The brain continues the pathways upward.",
  },
  {
    id: "esophagus",
    name: "Esophagus",
    system: "digestive",
    purpose: "Moves a swallowed bite from the throat to the stomach.",
    cycle: [
      "The upper sphincter opens.",
      "A peristaltic wave pushes the bolus down.",
      "The lower sphincter opens into the stomach.",
    ],
    dependsOn: "Swallowing is timed by the brainstem. The tube runs just behind the airway, so the two systems have to take turns.",
  },
  {
    id: "stomach",
    name: "Stomach",
    system: "digestive",
    purpose: "Stores a meal and starts protein digestion in acid.",
    cycle: [
      "The wall relaxes to accept food.",
      "Muscle churns it with acid and pepsin.",
      "Chyme is released a little at a time into the small intestine.",
    ],
    dependsOn: "The vagus nerve paces secretion. The liver and the intestine take over once chyme leaves.",
  },
  {
    id: "liver",
    name: "Liver",
    system: "digestive",
    purpose: "Processes nutrients just absorbed from the gut, makes bile, and stores glycogen.",
    cycle: [
      "Nutrient-rich blood arrives in the hepatic portal vein.",
      "Hepatocytes sort, store, and detoxify.",
      "Bile leaves toward the intestine, and processed blood returns toward the heart.",
    ],
    dependsOn: "It sits on both the digestive path and the cardiovascular return to the heart.",
  },
  {
    id: "intestines",
    name: "Intestines",
    system: "digestive",
    purpose: "Finish digestion and absorb water and nutrients.",
    cycle: [
      "Enzymes and bile meet the chyme in the small intestine.",
      "Villi absorb nutrients into blood and lymph.",
      "The large intestine reclaims water and compacts what remains.",
    ],
    dependsOn: "The liver supplies bile. Blood leaving the gut goes back through the liver before the heart.",
  },
  {
    id: "skull",
    name: "Skull",
    system: "skeletal",
    purpose: "The cranium protects the brain and frames the eyes, ears, and airway.",
    cycle: [
      "Flat bones form a rigid vault.",
      "Sutures lock that vault in adults.",
      "Openings at the base let the spinal cord and vessels through.",
    ],
    dependsOn: "It is the skeletal partner of the brain. The cord continues through the foramen magnum.",
  },
  {
    id: "ribcage",
    name: "Ribcage",
    system: "skeletal",
    purpose: "Protects the heart and lungs, and moves to change the volume of the chest.",
    cycle: [
      "Intercostal muscles lift the ribs.",
      "The chest widens as the diaphragm drops.",
      "The ribs settle as air leaves.",
    ],
    dependsOn: "Every quiet breath is a joint effort with the diaphragm. The cage also shelters the heart.",
  },
  {
    id: "vertebral-column",
    name: "Vertebral column",
    system: "skeletal",
    purpose: "Stacked vertebrae that support the trunk and shield the spinal cord.",
    cycle: [
      "Discs cushion compression.",
      "Facet joints guide bending and twisting.",
      "The canal in each vertebra lines up to house the cord.",
    ],
    dependsOn: "It is the bone shell of the nervous system's main highway. Muscles attached to the vertebrae hold posture.",
  },
  {
    id: "femur",
    name: "Femur",
    system: "skeletal",
    purpose: "The thigh bone, shaped to carry the weight of the body.",
    cycle: [
      "Trabeculae in the head line up with the load from the hip.",
      "Compact bone in the shaft resists bending.",
      "Muscles on the shaft swing the leg.",
    ],
    dependsOn: "Nerves from the lumbar plexus drive those muscles. Marrow inside the shaft makes blood cells.",
  },
]

export function organsInSystem(system: SystemId): Organ[] {
  return ORGANS.filter((organ) => organ.system === system)
}

export function organById(id: string): Organ | undefined {
  return ORGANS.find((organ) => organ.id === id)
}
