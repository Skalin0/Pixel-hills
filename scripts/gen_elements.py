#!/usr/bin/env python3
"""Generate src/data/elements.data.ts. Not used at runtime."""

import json
from pathlib import Path

SYMBOLS = """
H He Li Be B C N O F Ne
Na Mg Al Si P S Cl Ar K Ca
Sc Ti V Cr Mn Fe Co Ni Cu Zn
Ga Ge As Se Br Kr Rb Sr Y Zr
Nb Mo Tc Ru Rh Pd Ag Cd In Sn
Sb Te I Xe Cs Ba La Ce Pr Nd
Pm Sm Eu Gd Tb Dy Ho Er Tm Yb
Lu Hf Ta W Re Os Ir Pt Au Hg
Tl Pb Bi Po At Rn Fr Ra Ac Th
Pa U Np Pu Am Cm Bk Cf Es Fm
Md No Lr Rf Db Sg Bh Hs Mt Ds
Rg Cn Nh Fl Mc Lv Ts Og
""".split()

NAMES = """
Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon
Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium
Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc
Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium
Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin
Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium
Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium
Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury
Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium
Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium
Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium
Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson
""".split()

MASSES = """
1.008 4.0026 6.94 9.0122 10.81 12.011 14.007 15.999 18.998 20.180
22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.948 39.098 40.078
44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38
69.723 72.630 74.922 78.971 79.904 83.798 85.468 87.62 88.906 91.224
92.906 95.95 [98] 101.07 102.91 106.42 107.87 112.41 114.82 118.71
121.76 127.60 126.90 131.29 132.91 137.33 138.91 140.12 140.91 144.24
[145] 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05
174.97 178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59
204.38 207.2 208.98 [209] [210] [222] [223] [226] [227] 232.04
231.04 238.03 [237] [244] [243] [247] [247] [251] [252] [257]
[258] [259] [266] [267] [268] [269] [270] [269] [278] [281]
[282] [285] [286] [289] [290] [293] [294] [294]
""".split()

SHELLS = """
1
2
2,1
2,2
2,3
2,4
2,5
2,6
2,7
2,8
2,8,1
2,8,2
2,8,3
2,8,4
2,8,5
2,8,6
2,8,7
2,8,8
2,8,8,1
2,8,8,2
2,8,9,2
2,8,10,2
2,8,11,2
2,8,13,1
2,8,13,2
2,8,14,2
2,8,15,2
2,8,16,2
2,8,18,1
2,8,18,2
2,8,18,3
2,8,18,4
2,8,18,5
2,8,18,6
2,8,18,7
2,8,18,8
2,8,18,8,1
2,8,18,8,2
2,8,18,9,2
2,8,18,10,2
2,8,18,12,1
2,8,18,13,1
2,8,18,13,2
2,8,18,15,1
2,8,18,16,1
2,8,18,18
2,8,18,18,1
2,8,18,18,2
2,8,18,18,3
2,8,18,18,4
2,8,18,18,5
2,8,18,18,6
2,8,18,18,7
2,8,18,18,8
2,8,18,18,8,1
2,8,18,18,8,2
2,8,18,18,9,2
2,8,18,19,9,2
2,8,18,21,8,2
2,8,18,22,8,2
2,8,18,23,8,2
2,8,18,24,8,2
2,8,18,25,8,2
2,8,18,25,9,2
2,8,18,27,8,2
2,8,18,28,8,2
2,8,18,29,8,2
2,8,18,30,8,2
2,8,18,31,8,2
2,8,18,32,8,2
2,8,18,32,9,2
2,8,18,32,10,2
2,8,18,32,11,2
2,8,18,32,12,2
2,8,18,32,13,2
2,8,18,32,14,2
2,8,18,32,15,2
2,8,18,32,17,1
2,8,18,32,18,1
2,8,18,32,18,2
2,8,18,32,18,3
2,8,18,32,18,4
2,8,18,32,18,5
2,8,18,32,18,6
2,8,18,32,18,7
2,8,18,32,18,8
2,8,18,32,18,8,1
2,8,18,32,18,8,2
2,8,18,32,18,9,2
2,8,18,32,18,10,2
2,8,18,32,20,9,2
2,8,18,32,21,9,2
2,8,18,32,22,9,2
2,8,18,32,24,8,2
2,8,18,32,25,8,2
2,8,18,32,25,9,2
2,8,18,32,27,8,2
2,8,18,32,28,8,2
2,8,18,32,29,8,2
2,8,18,32,30,8,2
2,8,18,32,31,8,2
2,8,18,32,32,8,2
2,8,18,32,32,8,3
2,8,18,32,32,10,2
2,8,18,32,32,11,2
2,8,18,32,32,12,2
2,8,18,32,32,13,2
2,8,18,32,32,14,2
2,8,18,32,32,15,2
2,8,18,32,32,16,2
2,8,18,32,32,18,1
2,8,18,32,32,18,2
2,8,18,32,32,18,3
2,8,18,32,32,18,4
2,8,18,32,32,18,5
2,8,18,32,32,18,6
2,8,18,32,32,18,7
2,8,18,32,32,18,8
""".strip().splitlines()

SUMMARIES = [
    "The lightest element. Stars fuse it, and it is the H in H₂O.",
    "A noble gas that stays alone. It is the coolant in many cryogenic labs.",
    "The lightest alkali metal. It is soft, reactive, and the heart of many rechargeable cells.",
    "A stiff, light alkaline-earth metal used in X-ray windows and a few alloys.",
    "A metalloid. Borosilicate glass and borax both borrow its name.",
    "The skeleton of organic chemistry, whether the sample is graphite, diamond, or a cell.",
    "Most of the air you are breathing. The N≡N bond is why fertilizer chemistry is hard.",
    "The gas used in respiration, and the partner in water and in most mineral oxides.",
    "The most electronegative element. This pale halogen reacts with almost anything.",
    "A noble gas. Discharge lamps that glow red-orange are usually neon.",
    "A soft alkali metal that skitters on water. With chlorine it becomes table salt.",
    "A light structural metal. A magnesium ion also sits in every chlorophyll molecule.",
    "A light metal that protects itself with a tight coat of oxide.",
    "The metalloid of sand, window glass, and the chips in this computer.",
    "A nonmetal in DNA and in ATP. White phosphorus ignites on contact with air.",
    "The yellow nonmetal of sulfides, matches, and many volcanic smells.",
    "A green halogen. It disinfects water and finishes as chloride in salts.",
    "The noble gas that makes up about one percent of air, used as a shield in welding.",
    "An alkali metal your nerves use as K⁺. The metal itself reacts violently with water.",
    "The metal of limestone, cement, and the mineral part of bone.",
    "A scarce, light transition metal found in a few aluminium alloys.",
    "Strong for its weight and slow to corrode. Airframes and joint implants both use it.",
    "Added to steel to make the alloy tougher.",
    "The hard metal that makes stainless steel resist rust.",
    "Used to clean oxygen out of molten steel, and in some battery chemistries.",
    "The metal of steel, of hemoglobin, and of the Earth's core.",
    "Colors some glass deep blue, and stabilizes many lithium-ion cathodes.",
    "Resists corrosion. You meet it in plating, coins, and nichrome wire.",
    "A reddish metal. Among the pure metals, only silver conducts electricity better.",
    "Coats steel so the steel rusts later, and shows up as a trace element in enzymes.",
    "Melts in a warm hand. Gallium arsenide and gallium nitride are semiconductor workhorses.",
    "A metalloid semiconductor that mattered in electronics before silicon took over.",
    "A metalloid with famously toxic compounds, also used in tiny amounts to dope silicon.",
    "Used to decolorize glass, and a trace nutrient with a narrow safe range.",
    "The only halogen that is a liquid at room temperature, deep red-brown.",
    "A noble gas used in some bright lamps. The meter was once defined with its light.",
    "A soft alkali metal that ignites in air. A few atomic clocks use its transitions.",
    "Burns crimson in a flame test. Fireworks use its salts for red.",
    "Used in red phosphors and in the crystals of YAG lasers.",
    "Resists corrosion even in hot water. Nuclear fuel rods are often clad with it.",
    "Strengthens steel and, as an alloy, superconducts in the magnets of MRI machines.",
    "Toughens steel at high temperature. Nitrogenase enzymes also depend on it.",
    "The lightest element with no stable isotope. Hospitals use it as a short-lived tracer.",
    "A rare platinum-group metal used in electrical contacts and as a catalyst.",
    "Scarcer than gold, and the reflective metal in many catalytic converters.",
    "Absorbs huge volumes of hydrogen and catalyzes hydrogenation reactions.",
    "The best electrical conductor among the metals, and slow to tarnish when pure.",
    "A soft, toxic metal used in some rechargeable cells and in older pigments.",
    "Soft enough to leave a mark. Indium tin oxide is the clear conductor in many touch screens.",
    "Coats the steel in tin cans, and alloys with copper to make bronze.",
    "A brittle metalloid used to harden lead and in some flame retardants.",
    "A brittle metalloid added to alloys, and a semiconductor in some solar cells.",
    "A violet-gray halogen. Thyroid hormones are built around its atoms.",
    "A heavy noble gas used in flash lamps, ion thrusters, and as an anesthetic.",
    "The most reactive stable alkali metal. The second is defined with a caesium clock.",
    "Its sulfate suspension shows up on X-rays of the gut. The metal itself is reactive.",
    "The first lanthanide. Camera lenses and nickel-metal hydride batteries both use it.",
    "The most abundant lanthanide, used in catalytic converters and in lighter flints.",
    "Used in strong magnets and in the yellow glass of some welders' goggles.",
    "The lanthanide in the strong permanent magnets of headphones, motors, and turbines.",
    "A radioactive lanthanide with no stable isotope, used in a few tiny nuclear batteries.",
    "Samarium–cobalt magnets stay strong when they get hot.",
    "Phosphors that glow red or blue in lamps and screens often contain europium.",
    "A contrast agent in MRI. Its ions change how nearby water protons relax.",
    "Used in green phosphors and in alloys that change shape in a magnetic field.",
    "Added to neodymium magnets so they do not lose strength as they warm up.",
    "Has one of the highest magnetic moments of any element, and shows up in some lasers.",
    "Erbium ions amplify the infrared light inside fiber-optic cables.",
    "The least abundant of the stable lanthanides, used in some portable X-ray sources.",
    "A soft lanthanide used in certain atomic clocks and stainless steels.",
    "The last lanthanide. Lutetium compounds are used in PET detectors.",
    "Absorbs neutrons strongly, so reactor control rods are often made of it.",
    "Almost immune to acid. Compact capacitors use its oxide as the dielectric.",
    "The highest melting point of any metal. Filaments and cutting tools rely on that.",
    "A rare metal added to the nickel superalloys in jet engines.",
    "The densest stable element. A few specialized alloys and electrical contacts use it.",
    "Extremely slow to corrode. A thin layer of it in ancient clay marks the end of the dinosaurs.",
    "A catalyst in car exhausts, a laboratory ware metal, and slow to tarnish.",
    "Soft, conductive, and content to stay metallic in air and water.",
    "The only metal that is liquid in a warm room. The vapor is toxic.",
    "Soft and very toxic. Its salts were once used as pest poisons.",
    "Dense, soft, and easy to cast. Battery plates still use it; its compounds are toxic.",
    "Brittle, with a low melting point. Some stomach medicines use its salts.",
    "Intensely radioactive. Marie Curie isolated it from pitchblende.",
    "A halogen so radioactive that a visible speck would vaporize from its own heat.",
    "A radioactive noble gas. It can seep from soil into closed rooms.",
    "An alkali metal so rare that a visible sample has never been assembled. It decays in minutes.",
    "Glows from its own radioactivity. Luminous paint once used its salts.",
    "The namesake of the actinides, rarer than radium and strongly radioactive.",
    "A long-lived actinide. Some reactor designs are built around a thorium fuel cycle.",
    "Sits in the decay chain between thorium and uranium, and is scarce in nature.",
    "Nuclear fuel. The fissile isotope is U-235; most natural uranium is U-238.",
    "The first element made by people, by bombarding uranium with neutrons.",
    "Used in some nuclear fuels. It is both chemically toxic and radioactive.",
    "A synthetic actinide. A tiny amount of it ionizes the air inside many smoke detectors.",
    "Named for Marie and Pierre Curie. Some space probes use it as a heat source.",
    "Made a few micrograms at a time, mostly so chemists can study the next elements.",
    "A strong neutron emitter, used to start reactors and in some elemental analyzers.",
    "First found in the debris of the first hydrogen-bomb test.",
    "Can be made only in unweighable amounts. Its chemistry is known from a few atoms.",
    "Named for Mendeleev. Atoms are produced one by one in accelerators.",
    "Named for Alfred Nobel. Confirmed only after detectors counted individual decays.",
    "The last actinide. Its longest-lived known isotopes last a few hours.",
    "A synthetic group-4 metal named for Ernest Rutherford. Atoms decay in minutes or less.",
    "Named for the town of Dubna. Only short-lived atoms have been studied.",
    "Named for Glenn Seaborg, who helped build the transuranic table. It is predicted to resemble tungsten.",
    "Named for Niels Bohr. Its chemistry is predicted to resemble rhenium.",
    "Named for the German state of Hesse. It is predicted to resemble osmium.",
    "Named for Lise Meitner. So few atoms have been made that its chemistry is still thin.",
    "Named for Darmstadt. Its known isotopes decay in seconds or less.",
    "Named for Wilhelm Röntgen. It is predicted to behave a little like gold.",
    "Named for Copernicus. Theory says it may be an unusually volatile group-12 metal.",
    "Named for Japan. It is produced a few atoms at a time in fusion experiments.",
    "Named for the physicist Georgy Flerov. Some isotopes live on the order of seconds.",
    "Named for Moscow Oblast, where the Joint Institute for Nuclear Research sits.",
    "Named for the Lawrence Livermore National Laboratory, a partner in its discovery.",
    "A synthetic halogen, named for Tennessee, made by firing calcium at berkelium.",
    "A synthetic noble gas, named for Yuri Oganessian, and the heaviest element with a name so far.",
]


def category(z: int) -> str:
    if z in {3, 11, 19, 37, 55, 87}:
        return "alkali"
    if z in {4, 12, 20, 38, 56, 88}:
        return "alkaline"
    if 57 <= z <= 71:
        return "lanthanide"
    if 89 <= z <= 103:
        return "actinide"
    if z in {1, 6, 7, 8, 15, 16, 34}:
        return "nonmetal"
    if z in {5, 14, 32, 33, 51, 52}:
        return "metalloid"
    if z in {9, 17, 35, 53, 85, 117}:
        return "halogen"
    if z in {2, 10, 18, 36, 54, 86, 118}:
        return "noble"
    if z in {13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116}:
        return "post-transition"
    if z in set(range(21, 31)) | set(range(39, 49)) | set(range(72, 81)) | set(range(104, 113)):
        return "transition"
    raise SystemExit(f"no category for {z}")


def main() -> None:
    assert len(SYMBOLS) == 118, len(SYMBOLS)
    assert len(NAMES) == 118, len(NAMES)
    assert len(MASSES) == 118, len(MASSES)
    assert len(SHELLS) == 118, len(SHELLS)
    assert len(SUMMARIES) == 118, len(SUMMARIES)
    rows = []
    for i in range(118):
        z = i + 1
        shells = [int(part) for part in SHELLS[i].split(",")]
        assert sum(shells) == z, (z, shells, sum(shells))
        rows.append(
            {
                "z": z,
                "symbol": SYMBOLS[i],
                "name": NAMES[i],
                "mass": MASSES[i],
                "category": category(z),
                "shells": shells,
                "summary": SUMMARIES[i],
            }
        )
    # Spot-check known ground configurations.
    by_z = {row["z"]: row["shells"] for row in rows}
    assert by_z[24] == [2, 8, 13, 1]
    assert by_z[29] == [2, 8, 18, 1]
    assert by_z[46] == [2, 8, 18, 18]
    assert by_z[78] == [2, 8, 18, 32, 17, 1]
    assert by_z[103] == [2, 8, 18, 32, 32, 8, 3]
    out = ["// Generated by scripts/gen_elements.py — edit the script, then rerun it.", ""]
    out.append(
        'export type Category = "alkali" | "alkaline" | "transition" | "post-transition" | "metalloid" | "nonmetal" | "halogen" | "noble" | "lanthanide" | "actinide"'
    )
    out.append("")
    out.append("export type ElementRecord = {")
    out.append("  z: number")
    out.append("  symbol: string")
    out.append("  name: string")
    out.append("  mass: string")
    out.append("  category: Category")
    out.append("  shells: number[]")
    out.append("  summary: string")
    out.append("}")
    out.append("")
    out.append("export const ELEMENTS: ElementRecord[] = [")
    for row in rows:
        shells = ", ".join(str(n) for n in row["shells"])
        out.append(
            "  {"
            f" z: {row['z']}, symbol: {json.dumps(row['symbol'])}, name: {json.dumps(row['name'])},"
            f" mass: {json.dumps(row['mass'])}, category: {json.dumps(row['category'])},"
            f" shells: [{shells}], summary: {json.dumps(row['summary'])} "
            "},"
        )
    out.append("]")
    out.append("")
    path = Path("/workspace/src/data/elements.data.ts")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(out), encoding="utf-8")
    print(f"wrote {path} ({len(rows)} elements)")


if __name__ == "__main__":
    main()
