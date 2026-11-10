# Pixel Hills

Pixel Hills is an interactive virtual learning lab for chemistry, biology, physics, and the geography of Rwanda. It runs in the browser with React, Vite, and TypeScript.

Accounts and courses stay in `localStorage`. A password you create is stored only as a salted hash. There is no checkout. The seat prices on the home page are planning figures.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:5194](http://localhost:5194).

```bash
npm run build
npm run preview
```

## What you can do

- **Chemistry.** All 118 elements on the 18-column table, including the lanthanide and actinide rows. Filter by category, open a Bohr model, or pick two elements in the reaction lab. About twenty combinations include a balanced equation and an energy note.
- **Biology.** A front-view figure with cardiovascular, respiratory, digestive, nervous, and skeletal systems. Open an organ for its job, a three-step cycle, and what it depends on. The CO warning marks the heart and lungs.
- **Physics.** Projectile motion with angle, speed, and gravity. Range, max height, and flight time use the no-drag formulas. Circuits, waves, and optics are listed and not simulated.
- **Geography.** Rwanda's five provinces from the [geoBoundaries](https://www.geoboundaries.org) ADM1 file (CC BY 4.0), fetched when the page opens. A bundled copy is the next fallback, then a schematic. Districts, capitals, and a filterable set of places sit beside the map.
- **Plans.** Foundations, intermediate, and advanced tracks for each subject, linked into the benches.
- **Dashboard.** Open the seeded teacher or student with the demo buttons, or create your own account. Students enroll and leave courses. Teachers publish and delete courses. The demo profiles have no password.

## Project structure

```
src/
  components/     layout, Bohr model, body diagram, UI primitives
  data/           elements, reactions, anatomy, Rwanda, plans, local store
  pages/          home, four benches, plans, dashboard
public/geo/       bundled geoBoundaries extract
```
