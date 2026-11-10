// Data for the Human Biology Anatomy Explorer.
// Ported from the BioChem Lab biology module. Dependency strings contain a small
// amount of inline HTML (<strong>) and are rendered as trusted markup.

export interface OrganInfo {
  name: string
  purpose: string
  cycle: string[]
  dependencies: string[]
}

export interface SystemInfo {
  label: string
  color: string
  purpose: string
  cycle: string[]
  dependencies: string[]
  organs: Record<string, OrganInfo>
}

export type SystemKey =
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'nervous'
  | 'skeletal'
  | 'reproductive'

export const SYSTEMS: Record<SystemKey, SystemInfo> = {
  cardiovascular: {
    label: 'Cardiovascular',
    color: '#dc143c',
    purpose:
      'The cardiovascular system is the body\u2019s transport network. It pumps blood through a closed circuit of vessels, delivering oxygen and nutrients to every cell while collecting carbon dioxide and metabolic waste for removal.',
    cycle: [
      'Deoxygenated blood enters the right atrium, passes through the tricuspid valve into the right ventricle, and is pumped to the lungs via the pulmonary arteries.',
      'Oxygenated blood returns from the lungs into the left atrium, flows through the mitral valve into the left ventricle, and is ejected into the aorta during systole.',
      'The aorta branches into arteries and capillaries where gas and nutrient exchange occurs; deoxygenated blood then drains through veins back to the right atrium, completing the loop.',
    ],
    dependencies: [
      '<strong>Respiratory:</strong> Pulmonary circulation depends on the lungs to oxygenate blood before it re-enters the left side of the heart.',
      '<strong>Digestive:</strong> Absorbed nutrients from the small intestine enter the bloodstream and are distributed by the cardiovascular system.',
      '<strong>Nervous:</strong> The autonomic nervous system adjusts heart rate and vessel diameter to match activity, stress, and blood-pressure needs.',
    ],
    organs: {
      heart: {
        name: 'Heart',
        purpose:
          'A four-chambered muscular pump that maintains unidirectional blood flow through pulmonary and systemic circuits using coordinated electrical and mechanical contractions.',
        cycle: [
          'The sinoatrial (SA) node fires, triggering atrial contraction that fills the ventricles through open atrioventricular valves.',
          'Ventricular systole closes AV valves, opens semilunar valves, and ejects blood into the pulmonary trunk and aorta.',
          'Ventricular diastole allows the chambers to refill passively and actively, resetting the cardiac cycle for the next beat.',
        ],
        dependencies: [
          '<strong>Respiratory:</strong> Left ventricular output is only useful after pulmonary gas exchange reloads hemoglobin with oxygen.',
          '<strong>Nervous:</strong> Sympathetic and parasympathetic nerves modulate pacemaker rate and contractile force.',
          '<strong>Digestive:</strong> Nutrient-rich blood from the hepatic portal system eventually reaches the heart for whole-body distribution.',
        ],
      },
      aorta: {
        name: 'Aorta & Major Arteries',
        purpose:
          'The aorta is the largest artery, carrying high-pressure oxygenated blood from the left ventricle through arch branches to the head, and continuing as the descending aorta to iliac, femoral, and brachial arteries that supply every limb.',
        cycle: [
          'During ventricular ejection, elastic aortic walls stretch to absorb the pressure wave of systole.',
          'Branch arteries (carotid, subclavian, brachial, femoral) deliver blood along the full length of arms and legs to capillary beds in hands and feet.',
          'Arterioles regulate local resistance; downstream capillaries exchange gases and nutrients before blood enters the venous return.',
        ],
        dependencies: [
          '<strong>Heart:</strong> Arterial flow is driven entirely by cardiac output and aortic valve function.',
          '<strong>Respiratory:</strong> Oxygen content of aortic blood reflects recent pulmonary exchange efficiency.',
          '<strong>Nervous:</strong> Vasomotor control adjusts arterial tone to redirect blood during exercise or stress.',
        ],
      },
      venaCava: {
        name: 'Venae Cavae & Major Veins',
        purpose:
          'The superior and inferior venae cavae collect deoxygenated blood from the upper and lower body\u2014including brachial, saphenous, and femoral veins returning from the limbs\u2014and deliver it to the right atrium at low pressure.',
        cycle: [
          'Capillaries in the hands and feet merge into venules and veins that transport blood toward the thoracic cavity.',
          'Skeletal muscle contraction and one-way venous valves in arms and legs assist upward flow against gravity.',
          'The superior and inferior venae cavae empty into the right atrium, completing systemic venous return.',
        ],
        dependencies: [
          '<strong>Heart:</strong> Right atrial filling depends on continuous venous return from the body.',
          '<strong>Respiratory:</strong> The respiratory pump during inhalation augments venous return to the heart.',
          '<strong>Digestive:</strong> Nutrient absorption increases splanchnic venous flow through the hepatic portal system before rejoining systemic veins.',
        ],
      },
    },
  },
  respiratory: {
    label: 'Respiratory',
    color: '#06b6d4',
    purpose:
      'The respiratory system moves air into and out of the lungs, where oxygen diffuses into blood and carbon dioxide diffuses out, maintaining the gas composition required for cellular metabolism.',
    cycle: [
      'Inhalation: the diaphragm contracts and the rib cage expands, lowering thoracic pressure so air flows in through the upper airway.',
      'Gas exchange: inhaled air reaches alveoli where O\u2082 diffuses into pulmonary capillaries and CO\u2082 diffuses into alveolar air.',
      'Exhalation: the diaphragm relaxes, thoracic volume decreases, and CO\u2082-rich air is expelled, preparing the lungs for the next breath.',
    ],
    dependencies: [
      '<strong>Cardiovascular:</strong> Pulmonary capillaries must carry blood past alveoli for gas exchange to affect the whole body.',
      '<strong>Nervous:</strong> The brainstem respiratory centers set breathing rate and depth in response to CO\u2082 and O\u2082 levels.',
      '<strong>Digestive:</strong> The diaphragm separates thoracic and abdominal cavities; abdominal distension can restrict lung expansion.',
    ],
    organs: {
      trachea: {
        name: 'Trachea (Windpipe)',
        purpose:
          'A cartilage-reinforced airway that conducts warm, filtered air from the larynx to the bronchi while keeping the passage open during breathing.',
        cycle: [
          'Air passes through the larynx and enters the trachea, where ciliated epithelium traps particles in mucus.',
          'C-shaped cartilage rings maintain airway patency as thoracic pressure changes during breathing.',
          'The trachea bifurcates at the carina into left and right main bronchi, directing air into each lung.',
        ],
        dependencies: [
          '<strong>Nervous:</strong> Cough reflex and bronchial tone are controlled by autonomic and somatic nerve pathways.',
          '<strong>Cardiovascular:</strong> Tracheal blood supply and oxygenation depend on nearby vascular delivery.',
          '<strong>Digestive:</strong> The esophagus lies posterior to the trachea; swallowing is coordinated to prevent aspiration.',
        ],
      },
      lungLeft: {
        name: 'Left Lung',
        purpose:
          'A two-lobed spongy organ containing bronchioles and alveoli where oxygen enters the blood and carbon dioxide leaves it during ventilation-perfusion matching.',
        cycle: [
          'The left main bronchus delivers air into lobar and segmental bronchioles within the upper and lower lobes.',
          'Terminal bronchioles open into alveolar sacs where oxygen diffuses into adjacent capillary blood.',
          'Carbon dioxide diffuses from blood into alveoli and is removed on exhalation through the same airway tree.',
        ],
        dependencies: [
          '<strong>Cardiovascular:</strong> Pulmonary arteries and veins encase alveoli; without blood flow, gas exchange cannot occur.',
          '<strong>Cardiovascular (systemic):</strong> The left lung shares thoracic space with the heart, which slightly compresses its volume.',
          '<strong>Nervous:</strong> Breathing rhythm and airway diameter are regulated by medullary and autonomic control.',
        ],
      },
      lungRight: {
        name: 'Right Lung',
        purpose:
          'A three-lobed lung with greater volume than the left; its extensive alveolar surface area maximizes gas exchange efficiency during each respiratory cycle.',
        cycle: [
          'Air enters via the right main bronchus and distributes through upper, middle, and lower lobar bronchi.',
          'Alveolar ventilation brings fresh air to the gas-exchange surface while pulmonary capillaries perfuse the same region.',
          'Matched ventilation and perfusion optimize oxygen uptake and CO\u2082 clearance before air exits during exhalation.',
        ],
        dependencies: [
          '<strong>Cardiovascular:</strong> Right ventricular output determines how much blood is available for pulmonary gas exchange.',
          '<strong>Nervous:</strong> Bronchodilation and bronchoconstriction adjust airway resistance under sympathetic and parasympathetic input.',
          '<strong>Digestive:</strong> The liver and stomach sit beneath the right hemidiaphragm, influencing diaphragmatic excursion during deep breathing.',
        ],
      },
    },
  },
  digestive: {
    label: 'Digestive',
    color: '#f59e0b',
    purpose:
      'The digestive system mechanically and chemically breaks down food into absorbable molecules, extracts nutrients and water, and eliminates solid waste, fueling every other organ system.',
    cycle: [
      'Ingestion and propulsion: food is chewed, swallowed, and moved through the GI tract by coordinated smooth-muscle contractions (peristalsis).',
      'Digestion and absorption: stomach acid and enzymes break food into chyme; the small intestine absorbs amino acids, sugars, fats, vitamins, and minerals into blood and lymph.',
      'Elimination: the large intestine reabsorbs water and electrolytes, compacts remaining material into feces, and expels it through defecation.',
    ],
    dependencies: [
      '<strong>Cardiovascular:</strong> Absorbed nutrients and water enter hepatic portal and systemic circulation for distribution.',
      '<strong>Nervous:</strong> Enteric and central nervous systems coordinate motility, enzyme secretion, and hunger/satiety signals.',
      '<strong>Respiratory:</strong> Adequate oxygen supports aerobic metabolism in GI tissues and the liver\u2019s processing of absorbed nutrients.',
    ],
    organs: {
      esophagus: {
        name: 'Esophagus',
        purpose:
          'A muscular tube that transports swallowed food from the pharynx to the stomach using sequential peristaltic waves, bypassing the airway.',
        cycle: [
          'The upper esophageal sphincter relaxes during swallowing, allowing a food bolus to enter the esophagus.',
          'Primary peristalsis pushes the bolus downward; secondary peristalsis clears any residual material.',
          'The lower esophageal sphincter opens to deliver chyme into the stomach, then closes to prevent gastric reflux.',
        ],
        dependencies: [
          '<strong>Nervous:</strong> Swallowing is coordinated by brainstem nuclei and vagal nerve input to esophageal muscle.',
          '<strong>Respiratory:</strong> The epiglottis closes over the trachea during swallowing to protect the airway.',
          '<strong>Cardiovascular:</strong> Esophageal wall perfusion supports the sustained smooth-muscle activity of peristalsis.',
        ],
      },
      stomach: {
        name: 'Stomach',
        purpose:
          'A J-shaped muscular reservoir that stores food, churns it with acid and pepsin, and gradually releases acidic chyme into the duodenum.',
        cycle: [
          'The stomach fundus relaxes (receptive relaxation) to accommodate incoming food without sharply raising pressure.',
          'Mixing waves combine food with hydrochloric acid and pepsin, beginning protein digestion and killing many pathogens.',
          'Pyloric sphincter-controlled release sends small volumes of chyme into the small intestine for further processing.',
        ],
        dependencies: [
          '<strong>Nervous:</strong> Vagus nerve stimulation increases motility and acid secretion during the cephalic and gastric phases.',
          '<strong>Cardiovascular:</strong> Post-meal splanchnic blood flow increases to support secretion and mixing.',
          '<strong>Respiratory:</strong> Diaphragmatic movement can compress the stomach; deep breathing aids venous return after large meals.',
        ],
      },
      intestines: {
        name: 'Small & Large Intestine',
        purpose:
          'The small intestine completes digestion and absorbs most nutrients; the large intestine reclaims water and electrolytes, forming and storing waste until elimination.',
        cycle: [
          'In the duodenum, bile and pancreatic enzymes emulsify fats and break down carbohydrates and proteins into absorbable units.',
          'Villi and microvilli in the jejunum and ileum absorb monosaccharides, amino acids, fatty acids, and vitamins into capillaries and lacteals.',
          'Remaining fluid and fiber pass to the colon, where water is reabsorbed and segmented contractions move content toward the rectum for excretion.',
        ],
        dependencies: [
          '<strong>Cardiovascular:</strong> Hepatic portal vein carries absorbed nutrients directly to the liver for processing and storage.',
          '<strong>Nervous:</strong> Enteric plexus and autonomic nerves regulate segmentation, haustral churning, and the gastrocolic reflex.',
          '<strong>Respiratory:</strong> Adequate oxygenation supports the high metabolic demand of intestinal absorptive epithelium.',
        ],
      },
    },
  },
  nervous: {
    label: 'Nervous',
    color: '#8b5cf6',
    purpose:
      'The nervous system detects internal and external changes, integrates information in the brain, and sends rapid electrical signals to coordinate movement, organ function, memory, and emotion.',
    cycle: [
      'Sensory reception: specialized receptors transduce stimuli (touch, pain, light, chemical) into graded potentials and then action potentials.',
      'Integration: the spinal cord and brain interpret signals, compare them to past experience, and select an appropriate response.',
      'Motor output: efferent neurons release neurotransmitters at synapses with muscles or glands, producing movement or secretory changes within milliseconds to seconds.',
    ],
    dependencies: [
      '<strong>Cardiovascular:</strong> Cerebral blood flow delivers oxygen and glucose; without perfusion, neural tissue cannot sustain action potentials.',
      '<strong>Respiratory:</strong> Blood CO\u2082 and O\u2082 levels are monitored by chemoreceptors that adjust breathing via brainstem centers.',
      '<strong>Digestive:</strong> The gut\u2013brain axis uses vagal and hormonal signals to link nutrient status with appetite and motility.',
    ],
    organs: {
      brain: {
        name: 'Brain (Cerebrum)',
        purpose:
          'The brain processes sensory input, generates conscious thought and emotion, stores memory, and initiates voluntary and involuntary commands that regulate the entire body.',
        cycle: [
          'Sensory thalamic relay channels visual, auditory, somatosensory, and other input to specialized cortical regions.',
          'Association areas integrate information, compare it with memory, and plan motor or autonomic responses.',
          'Motor cortex and subcortical nuclei send descending commands through the internal capsule and brainstem to spinal or cranial motor neurons.',
        ],
        dependencies: [
          '<strong>Cardiovascular:</strong> The brain receives roughly 15\u201320% of cardiac output; ischemia rapidly impairs consciousness.',
          '<strong>Respiratory:</strong> Brainstem respiratory centers maintain breathing even when voluntary control is lost.',
          '<strong>Digestive:</strong> Hypothalamic and brainstem nuclei regulate hunger, thirst, and autonomic control of digestion.',
        ],
      },
      spinalCord: {
        name: 'Spinal Cord',
        purpose:
          'A cylindrical bundle of gray and white matter running through the vertebral column that relays signals between brain and body and executes fast reflex arcs without conscious input.',
        cycle: [
          'Afferent (sensory) axons enter dorsal roots and synapse in dorsal horn or ascend to the brain.',
          'Interneurons within gray matter process signals locally and can trigger reflex motor output.',
          'Efferent (motor) axons exit ventral roots to innervate skeletal muscle or preganglionic autonomic neurons.',
        ],
        dependencies: [
          '<strong>Brain:</strong> Descending tracts from the motor cortex and brainstem modulate spinal reflexes and voluntary movement.',
          '<strong>Cardiovascular:</strong> Spinal cord perfusion depends on vertebral and segmental arteries; autonomic preganglionic fibers regulate heart and vessels.',
          '<strong>Respiratory:</strong> Phrenic nerve roots (C3\u2013C5) originate near the cervical cord to drive diaphragm contraction.',
        ],
      },
      peripheralNerves: {
        name: 'Peripheral Nerve Pathways',
        purpose:
          'Cranial and spinal peripheral nerves extend sensory and motor fibers through the brachial and lumbosacral plexuses into every arm and leg, enabling the CNS to monitor and control distant tissues in real time.',
        cycle: [
          'Spinal nerve roots merge into plexuses (brachial for arms, lumbosacral for legs) that reorganize fibers into named peripheral nerves.',
          'Action potentials travel along myelinated axons via saltatory conduction at nodes of Ranvier, preserving signal speed down long limb pathways.',
          'Feedback from proprioceptors and nociceptors in hands and feet returns status information, closing sensorimotor loops for balance and protection.',
        ],
        dependencies: [
          '<strong>Cardiovascular:</strong> Nerve fibers require continuous oxygen and glucose supplied by surrounding capillary networks.',
          '<strong>Digestive:</strong> The vagus nerve mediates parasympathetic control of stomach acid, motility, and pancreatic secretion.',
          '<strong>Respiratory:</strong> Phrenic and intercostal nerves translate brainstem output into the mechanical work of breathing.',
        ],
      },
    },
  },
  skeletal: {
    label: 'Skeletal',
    color: '#ddd0b8',
    purpose:
      'The skeletal system provides structural support, protects vital organs, anchors muscles for movement, and stores minerals such as calcium and phosphorus in bone matrix.',
    cycle: [
      'Osteoblasts deposit new bone matrix during growth and repair while osteoclasts resorb old tissue, maintaining bone shape and mineral balance.',
      'Synovial joints at long-bone ends allow lever-like movement when skeletal muscles contract across articulation points.',
      'Red bone marrow inside flat and spongy bones produces blood cells; yellow marrow stores lipids for energy reserves.',
    ],
    dependencies: [
      '<strong>Muscular:</strong> Bones cannot move themselves; tendons transfer muscle force to skeletal levers at joints.',
      '<strong>Cardiovascular:</strong> Bone marrow hematopoiesis supplies erythrocytes, leukocytes, and platelets to the bloodstream.',
      '<strong>Nervous:</strong> Sensory receptors in joints and periosteum provide proprioceptive feedback for balance and coordinated motion.',
    ],
    organs: {
      skull: {
        name: 'Skull (Cranium & Mandible)',
        purpose:
          'The skull encases and protects the brain, forms the facial skeleton, and provides attachment sites for muscles of mastication, expression, and neck movement.',
        cycle: [
          'Cranial bones fuse from separate centers during development, leaving sutures that allow slight flexibility in infancy before ossifying.',
          'The mandible articulates with the temporal bone at the temporomandibular joint, enabling chewing and speech movements.',
          'Sinuses within frontal, ethmoid, sphenoid, and maxillary bones lighten the head and warm or humidify inhaled air.',
        ],
        dependencies: [
          '<strong>Nervous:</strong> The cranial vault and foramen magnum protect the brain and allow passage of the spinal cord.',
          '<strong>Respiratory:</strong> Nasal cavity bones filter, warm, and moisten air before it reaches the lower airway.',
          '<strong>Digestive:</strong> Maxilla and mandible with teeth initiate mechanical digestion during chewing.',
        ],
      },
      ribcage: {
        name: 'Rib Cage & Sternum',
        purpose:
          'Twelve pairs of ribs connect posteriorly to the thoracic vertebrae and anteriorly to costal cartilage and the sternum, forming a protective cage around the heart and lungs.',
        cycle: [
          'During inhalation the external intercostal muscles elevate ribs, increasing thoracic volume and lowering intrapulmonary pressure.',
          'The sternum and costal cartilages transmit rib motion while allowing slight flexibility for chest expansion.',
          'During exhalation, elastic recoil of the rib cage and internal intercostal action reduce thoracic volume.',
        ],
        dependencies: [
          '<strong>Respiratory:</strong> Rib elevation is essential for tidal breathing and alveolar ventilation.',
          '<strong>Cardiovascular:</strong> The thoracic cage physically shields the heart and great vessels from trauma.',
          '<strong>Muscular:</strong> Intercostal and diaphragmatic muscles attach to ribs and sternum to drive breathing.',
        ],
      },
      spine: {
        name: 'Vertebral Column',
        purpose:
          'The spine supports the skull and upper body, protects the spinal cord within the vertebral canal, and allows flexible bending and rotation through intervertebral discs.',
        cycle: [
          'Cervical vertebrae (C1\u2013C7) support the head and protect nerve roots that supply the arms and diaphragm.',
          'Thoracic vertebrae (T1\u2013T12) articulate with ribs and resist flexion due to rib attachments.',
          'Lumbar vertebrae (L1\u2013L5) bear most upper-body weight and transfer load through the sacrum to the pelvis.',
        ],
        dependencies: [
          '<strong>Nervous:</strong> The vertebral canal houses the spinal cord and nerve root exits at each segment.',
          '<strong>Skeletal (pelvis):</strong> The sacrum locks the spine to the pelvis, transmitting weight to the lower limbs.',
          '<strong>Muscular:</strong> Erector spinae and core muscles stabilize vertebral alignment during movement.',
        ],
      },
      pelvis: {
        name: 'Pelvis (Hip Bones)',
        purpose:
          'The fused ilium, ischium, and pubis form a rigid basin that supports abdominal organs, anchors powerful leg muscles, and transfers body weight to the femurs at the hip joints.',
        cycle: [
          'The sacroiliac joints transfer spinal load into the pelvic ring with minimal movement under normal conditions.',
          'The acetabulum of each hip bone forms a deep socket that receives the femoral head for stable weight-bearing articulation.',
          'Pelvic tilt and rotation adjust posture during walking, running, and lifting to maintain center of gravity over the base of support.',
        ],
        dependencies: [
          '<strong>Digestive:</strong> Pelvic bones protect reproductive and distal digestive organs in the lower abdomen.',
          '<strong>Muscular:</strong> Gluteal and iliopsoas muscles originate on the pelvis to control hip and trunk motion.',
          '<strong>Cardiovascular:</strong> Major iliac vessels pass along the pelvic brim to supply the lower limbs.',
        ],
      },
      longBones: {
        name: 'Long Bones (Arms & Legs)',
        purpose:
          'Humeri, radii, ulnae, femora, tibiae, and fibulae act as levers for locomotion and manipulation, while their marrow cavities produce blood cells and store minerals.',
        cycle: [
          'Epiphyseal growth plates add length during childhood; after closure, bone remodeling continues throughout life via osteoblast\u2013osteoclast activity.',
          'Synovial fluid in knee, elbow, and other joints lubricates articulating surfaces during repetitive movement.',
          'Mineral homeostasis: parathyroid hormone and calcitonin regulate calcium release from or deposition into bone matrix as blood levels change.',
        ],
        dependencies: [
          '<strong>Muscular:</strong> Tendons insert on bony prominences (tubercles, trochanters) to convert muscle contraction into joint motion.',
          '<strong>Nervous:</strong> Periosteal and joint receptors provide proprioception for coordinated gait and grip.',
          '<strong>Cardiovascular:</strong> Nutrient arteries penetrate bone to supply osteocytes and marrow; fracture disrupts local perfusion.',
        ],
      },
    },
  },
  reproductive: {
    label: 'Reproductive',
    color: '#f9a8d4',
    purpose:
      'The reproductive system makes the cells that can start a new human life. Females and males have different organs, so this view shows both.',
    cycle: [
      'Females: an ovary releases an egg. The egg travels along a fallopian tube toward the uterus.',
      'Males: the testes make sperm. The sperm travel through the vas deferens, past the prostate, and out through the penis.',
      'If a sperm cell meets an egg, the fertilised egg can implant in the uterus and grow. If not, the cycle begins again.',
    ],
    dependencies: [
      '<strong>Nervous and hormones:</strong> The brain signals the ovaries and testes when to release eggs or make sperm.',
      '<strong>Cardiovascular:</strong> Blood brings the hormones and the oxygen these organs need.',
      '<strong>Skeletal:</strong> The pelvis protects the uterus, ovaries, prostate, and the paths the cells travel.',
    ],
    organs: {
      ovaries: {
        name: 'Ovaries',
        purpose: 'Two small organs in the female pelvis. They store eggs and release one during each cycle. They also make hormones.',
        cycle: [
          'An egg matures inside a follicle in the ovary.',
          'The ovary releases the egg. This is ovulation.',
          'The ovary then makes hormones that prepare the uterus.',
        ],
        dependencies: [
          '<strong>Fallopian tubes:</strong> The released egg moves into a tube.',
          '<strong>Uterus:</strong> Ovarian hormones change the lining of the uterus.',
        ],
      },
      fallopianTubes: {
        name: 'Fallopian tubes',
        purpose: 'Two tubes that carry an egg from an ovary to the uterus. Fertilisation usually happens here.',
        cycle: [
          'Tiny hairs and muscle in the tube move the egg toward the uterus.',
          'Sperm can meet the egg inside the tube.',
          'The egg, fertilised or not, continues toward the uterus.',
        ],
        dependencies: [
          '<strong>Ovaries:</strong> Each tube opens next to an ovary.',
          '<strong>Uterus:</strong> The other end of the tube joins the uterus.',
        ],
      },
      uterus: {
        name: 'Uterus',
        purpose: 'A muscular organ in the female pelvis. Its lining can hold a pregnancy, and its muscle can push a baby out during birth.',
        cycle: [
          'The lining thickens to prepare for a fertilised egg.',
          'If there is no pregnancy, the lining is shed. This is menstruation.',
          'The cycle then starts again.',
        ],
        dependencies: [
          '<strong>Ovaries:</strong> Their hormones control the lining.',
          '<strong>Vagina:</strong> The cervix of the uterus opens toward the vagina.',
        ],
      },
      vagina: {
        name: 'Vagina',
        purpose: 'A muscular canal that connects the uterus to the outside of the body. A baby passes through it during birth.',
        cycle: [
          'It stays collapsed and moist when at rest.',
          'It can stretch during birth.',
          'It then returns toward its usual size.',
        ],
        dependencies: [
          '<strong>Uterus:</strong> The cervix sits at the inner end.',
          '<strong>Pelvis:</strong> The pelvic muscles support the canal.',
        ],
      },
      testes: {
        name: 'Testes',
        purpose: 'Two organs in the male scrotum. They make sperm and the hormone testosterone. They sit outside the body because sperm develop best slightly below body temperature.',
        cycle: [
          'Cells inside the testes divide to make sperm.',
          'Sperm mature and are stored nearby.',
          'They then enter the vas deferens.',
        ],
        dependencies: [
          '<strong>Vas deferens:</strong> This tube carries sperm onward.',
          '<strong>Hormones:</strong> Signals from the brain control how much sperm is made.',
        ],
      },
      vasDeferens: {
        name: 'Vas deferens',
        purpose: 'A pair of tubes that carry sperm from the testes up into the pelvis and toward the urethra.',
        cycle: [
          'Muscle in the wall of the tube contracts.',
          'Sperm move up from the scrotum into the pelvis.',
          'They pass the prostate and join the urethra.',
        ],
        dependencies: [
          '<strong>Testes:</strong> Sperm enter from the testes.',
          '<strong>Prostate:</strong> Fluid from the prostate mixes with the sperm.',
        ],
      },
      prostate: {
        name: 'Prostate',
        purpose: 'A gland under the male bladder. It adds fluid that helps sperm move.',
        cycle: [
          'The gland makes a thin fluid.',
          'During ejaculation the fluid mixes with sperm.',
          'The mixture leaves through the urethra.',
        ],
        dependencies: [
          '<strong>Bladder:</strong> The prostate sits just below it. The urethra passes through the prostate.',
          '<strong>Testes:</strong> They supply the sperm that the fluid carries.',
        ],
      },
      penis: {
        name: 'Penis',
        purpose: 'The external male organ. The urethra inside it carries urine from the bladder, and it is also the path sperm leave the body.',
        cycle: [
          'Blood can fill the tissue so the penis becomes firm.',
          'Sperm pass along the urethra.',
          'The tissue then softens again.',
        ],
        dependencies: [
          '<strong>Cardiovascular:</strong> Blood flow changes its firmness.',
          '<strong>Urethra:</strong> One tube serves both urine and sperm, at different times.',
        ],
      },
    },
  },
}

export const SYSTEM_KEYS = Object.keys(SYSTEMS) as SystemKey[]
