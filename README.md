# Pixel Hills

**Pixel Hills** is an interactive virtual learning lab for **Chemistry**, **Biology**, **Physics**, and **Geography**, built with React + Vite + TypeScript.

## Features

### Chemistry (complete)
- **Interactive periodic table** with all 118 elements, laid out on the real 18-column grid (including the lanthanoid/actinoid rows and placeholders).
- **Category legend filter** — click a category (alkali metals, noble gasses, etc.) to highlight it and dim the rest.
- **Element detail** — click any element to open an enlarged, animated Bohr-model atom with atomic number, mass, electron shells and a short description.
- **Reaction Lab** — the periodic table stays above the lab. Under it, pick **two elements** or open a suggested reaction. Compound reactions, including sulfuric acid, are chosen from a substance list (for example `H2SO4 + 2NaOH → Na2SO4 + 2H2O`, `Zn + H2SO4 → ZnSO4 + H2`, `Zn + CuSO4 → ZnSO4 + Cu`). About 20 element reactions remain (for example `2Na + Cl2 → 2NaCl`).
- **Lab tools** — a school bench. Tap a beaker, burette, Bunsen burner, balance, or goggles to read what that tool is for.
- **Compare elements** — two to four elements side by side, or the whole table coloured by one property.
- **Molecules** — turn water, carbon dioxide, methane, ammonia, oxygen, nitrogen, ethene, or a sodium chloride ion pair. Single, double and triple bonds are drawn with one, two or three lines. The salt line is dashed because it is an attraction, not a covalent bond.
- **Balance equations** — change the coefficients until the atom counts match. Subscripts stay fixed.
- **Predict reactions** — six school challenges, including the one where copper does not release hydrogen from dilute acid.
- **pH scale** — a slider from 0 to 14, five indicators, and household liquids. One pH step is a factor of ten in hydrogen-ion concentration.
- **Titration** — strong acid in the flask, strong base from the burette. Equal moles meet at pH 7. Phenolphthalein turns pink just after that.
- **Language** — the header has an **EN / KIN** switch. Menus, the home page, physics controls, biology notes, geography eras, dashboards, and element descriptions switch language. Strings live in `src/i18n/locales/` and `src/i18n/surface.ts`. The Kinyarwanda is a machine draft. While KIN is on, a banner says it needs native-speaker review. The choice is saved in the browser. Pre-test and post-test questions, the consent paragraphs, and the survey item wording stay in English so both study groups still see the same instruments.

### Biology — Human Anatomy Explorer
- **Body-system explorer** — before a system is chosen, the page shows a clothed male figure and a clothed female figure, with no organs visible. Six systems can be selected: Cardiovascular, Respiratory, Digestive, Nervous, Skeletal, and Reproductive. Each system opens a male figure and a female figure. The organs on both figures can be clicked, and the shared systems use the same notes. Reproductive organs are drawn inside each pelvis: ovaries, fallopian tubes, uterus, and vagina on the female figure, and testes, vas deferens, prostate, and penis on the male figure. Cardiovascular plays a heartbeat with blood leaving the heart and returning through the veins. Nervous shows electrical pulses traveling from the brain down the spinal cord. Digestive shows swallowed food moving down the esophagus into the stomach. The motion pauses when the browser asks for reduced motion.
- **Organ drill-down** — with a system active, click an organ (heart, lungs, brain, spine, stomach, etc.) to read its fundamental purpose, a 3-step physiological cycle, and inter-system dependencies.
- **System Bridge demo** — a "Demo: CO Warning" button triggers a carbon-monoxide alert banner; "Simulate Impact" shows how CO affects the cardiovascular and respiratory systems, tinting the affected organs.
- **Cells** — an animal cell, a plant cell and a bacterium. Tap a part, or play “Find it”.
- **Microscope** — 40×, 100× and 400×, with focus. Onion cells show up easily. Red blood cells need 400×. Bacteria are specks at 400× and invisible at 40×.
- **DNA** — A pairs with T (two hydrogen bonds) and G pairs with C (three). The paired strand is built as the student types.
- **Genetics** — one-gene Punnett squares for pea colour and height. Two heterozygous parents give three dominant phenotypes and one recessive.
- **Heart** — both sides beat together. The right side goes to the lungs and the left side to the body. Output uses a 70 mL stroke volume. The ventricle fill rises and falls with the beat. Reduced motion replaces the animation with a slider.
- **Digestion** — starch starts in the mouth and finishes in the small intestine, protein starts in the stomach, fat is mainly broken down in the small intestine, and the large intestine takes back water.
- **Staying well** — handwashing, safe water, malaria nets and same-day fever tests, what a vaccine does, HIV facts without everyday-contact myths, and covering a cough. The page says it is not a diagnosis.

### Physics
- **Projectile motion** — adjust angle, speed, and gravity. A metre grid shows distance across the ground and height. The view rescales so the whole flight fits, and the axis numbers stay true distances. Range, max height, and flight time update with the sliders.
- **Simple circuits** — one battery, switch, and bulb. Current is voltage divided by resistance. Opening the switch stops the current and turns the bulb off.
- **Waves** — an 8 metre grid with a transverse wave. Change amplitude, wavelength, and frequency. Wave speed is frequency times wavelength.
- **Optics** — ray diagrams for a convex lens, a concave lens, and a concave mirror. Image distance comes from 1/f = 1/object distance + 1/image distance. Dashed lines show a virtual image.
- **Gravity** — the same mass dropped on Earth (9.81 m/s²), the Moon (1.62) and Mars (3.71), with no air resistance.
- **Simple machines** — an ideal lever, ramp and pulley. They trade force for distance. Friction is left out.
- **Energy** — a falling ball swaps potential and kinetic energy, and a kettle shows when the heat needed is still larger than the electrical energy supplied.
- **Electricity bill** — household wattages over 30 days, priced with the RURA residential bands from 1 October 2025 (89, 310 and 369 Frw/kWh, before VAT). The 406 MW figure is the national grid for the year ending June 2024, not a home.
- **Magnetism** — a bar magnet, then an electromagnet whose strength grows with turns and current. An iron core is drawn as 20 times stronger. That number is relative, not tesla. Reversing the current swaps the poles.
- **Sound** — 343 m/s in air near 20 °C, a flash-to-thunder delay, wavelength from speed and frequency, and no sound in a vacuum.

### Geography — Discover Rwanda
- **Interactive map** — Rwanda’s real outline, stored in the app from [geoBoundaries](https://www.geoboundaries.org) (CC BY 4.0). Provinces are ADM1, districts are ADM2, and sectors are ADM3. Choosing a province zooms to its districts. Choosing a district opens its sectors and highlights the one you pick. The map does not depend on a network request.
- **Province, district, and sector explorer** — browse the five provinces, then a district, then a sector. The notes are for class: neighbours, relief, climate, the Nile and Congo basins, and what people grow or do.
- **Lesson cards** — primary and secondary checks on place, water, administration, livelihoods, and ecosystems. Each card hides the answer until the student asks for it.
- **Past landscapes** — five eras of the same west-to-east slice: the old Kibaran rocks, a worn plateau, the opening of the Albertine Rift, the growth of the Virunga volcanoes, and the land on today’s map. Ages are approximate. Each era has a check question.
- **3D terrain** — a relief model you can turn. If the browser has no WebGL, the same view falls back to a flat shaded-relief map. A west–east and a north–south profile read height, water, and the Congo–Nile divide off the elevation grid.
- **Population** — the 30 districts coloured by the 2002, 2012, or 2022 census: people, people per km², or percent growth.
- **Rain and temperature** — monthly normals for six stations, with Rwanda’s four seasons.
- **Farming** — Season A 2026 production by district, plus tea factories.
- **Resources** — 2024 cassiterite, wolframite, and coltan; example power plants; Lake Kivu, Nyungwe, the Volcanoes park, and Akagera.
- **Volcanoes and earthquakes** — the Virunga summits, including Nyiragongo across the border, and a classroom sketch of the 3 February 2008 magnitude 5.9 Lake Kivu earthquake. The rings are not a warning.

### Lab tutor
The tutor sits on every lab page except the textbook-only study group. It answers the subject that is open: chemistry, biology, physics, or the geography of Rwanda. On the home page it asks which lab to open. It will not give a pre-test, post-test, or multiple-choice answer.

Gemini writes the reply only when `GEMINI_API_KEY` is set and the student either is signed in to the lab group (or is a teacher) or has typed the class code from `TUTOR_CLASS_CODE` into the tutor's **Class code** box. The class code must be at least 6 characters; a shorter saved code is ignored. Everyone else gets the lab-note reply, so an anonymous visitor's question never goes to Google. The server sends Gemini the question, the open subject, one earlier turn, and the closest lab notes (`gemini-3.5-flash-lite` unless `GEMINI_MODEL` says otherwise). The key stays on the server. A reply that leaves the subject, or that names a correct option, is discarded. Each address or account can ask 20 times a minute and use Gemini 40 times an hour, the whole server makes at most 240 Gemini calls an hour and 300 tutor questions a minute, and ten wrong class codes in an hour lock that visitor out of Gemini. Eighty wrong class codes in an hour pause Gemini for visitors until the hour passes, so dropping the visitor cookie does not start the guessing over. When the published host does not attach a visitor address, those counts use a visitor cookie instead of one shared total. Past any of those limits, or when Gemini fails, the tutor uses the lab notes. A question the notes do not cover stays on the open subject and is not sent to an outside reference. Each reply is labeled **Gemini** or **Lab notes**. The free Gemini tier can use question text to improve Google's products, so hand out the class code only where that use is acceptable. The textbook group does not see the tutor.

The chat panel scales up from the launch button, messages slide in from their own side, and three dots pulse while a reply is on its way. All of the motion stops when the browser asks for reduced motion.

### Published copy
The published site serves the built pages, the tutor function `api/tutor.ts`, and classroom accounts. Sign-up, login, courses, and enrollment are stored in the host database and always answer with JSON. A student who signs up there is not placed in the research study, so the labs stay open. Consent, tests, the survey, and exports still need the Express server and its SQLite file (see `docs/DEPLOYMENT.md`). On the published site the tutor reads `GEMINI_API_KEY` and `TUTOR_CLASS_CODE` from the host.

### Dashboard (accounts, courses, enrollment)
- **Accounts** — sign up or log in as a **student**. A **teacher** account also needs the teacher code. A **researcher** account is created by the seed script and can manage every course. Passwords are hashed with bcrypt in the database. The browser only keeps an httpOnly session cookie. A signup does not say whether an email is already registered. One visitor can create 3 accounts an hour, and the site accepts 40 new accounts an hour. After repeated wrong passwords, the owner can still sign in with the correct password.
- **Students** — browse the course catalog, enroll/leave courses, and see "My Courses".
- **Teachers** — publish courses (title, description, subject, and a list of lessons), see how many students enrolled, and delete their own courses.
- **Starter data** — `npm run seed` creates development accounts and three courses the first time the course table is empty.

The periodic table, geography, and lab-tool bench still run in the browser without an account. Visitors who are not logged in can also open the reaction lab, the body explorer, and the physics simulation. A logged-in **control** student cannot: those three modules are refused by the API and replaced with the study materials page. A control student who logs out is treated as a visitor again, because the simulations themselves still live in the browser.

## Getting started

```bash
npm install
cp .env.example .env
npm run seed
npm run dev:all
```

Open `http://localhost:5194`. The Vite server proxies `/api` to the API on port 5195. The lab is laid out for a phone as well as a desktop: the menu collapses, the two biology figures stack, and wide pieces such as the periodic table scroll inside the page instead of stretching it.

`npm run dev` starts only the lab UI. Login and the dashboard need `npm run dev:server` as well, which `dev:all` starts together.

### Development accounts

These exist only after `npm run seed`. Set each password in your local `.env`. The repository leaves those passwords blank.

| Role | Email |
| --- | --- |
| Teacher | `teacher@lab.dev` |
| Student | `student@lab.dev` |
| Researcher | `researcher@lab.dev` |

There is no passwordless demo button.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev:all` | API and lab UI together |
| `npm run dev:server` | API only |
| `npm run dev` | Lab UI only |
| `npm run seed` | Development accounts and starter courses |
| `npm test` | API tests for auth, roles, consent, groups, the quiz, events, the survey, and the CSV export |
| `npm run build` | Typecheck the UI and the API, then build the UI |
| `npm run preview` | Serve the built UI |

### Build for production

```bash
npm run build
npm run preview
```

The preview server also proxies `/api`, so the API process still has to be running.

## Study flow (phase 2)

A student who logs in and has not accepted the current consent form is taken to `/consent` and cannot open the rest of the app. Decline logs them out and does not create a participant. Agree stores the consent version and the time, creates an anonymous ID such as `P-0001`, and assigns a group.

Joining takes the study code in `STUDY_JOIN_CODE`, which the student types on the consent page. In development, with the code unset, anyone may join. With `NODE_ENV=production` and no code, enrollment is closed, so a public server does not enroll strangers. A student who already joined does not need the code again when the form version changes. Each participant can store at most 20,000 activity events; later ones are dropped. Replace the draft wording in `content/consent.json` with your approved form before you give anyone the code.

New students follow the researcher’s assignment setting:

- **Balanced random** gives the next student the group that currently has fewer people. When the counts are equal, the choice is a coin flip. The two groups never differ by more than one.
- **This class: virtual lab** or **This class: textbook only** puts every student who consents while that setting is saved into the same group. Use this when a whole class should be together. The researcher can also change one participant’s group afterwards. The time and the method (`random` or `manual`) are stored.

The researcher dashboard lists participant ID, group, consent version, and completion. Completion stays “In progress” until a later phase marks the study finished. Names and emails are not on that list.

## Tests (phase 3)

Question prompts and choices live in `content/questions/`. Each file is one topic. The correct choice stays in `content/questions/answer-key.json` on the server. That file is not in the repository and is not published, so opening a site file does not reveal the answers. The sample banks are placeholders: each prompt starts with “Placeholder question.” Replace them with your own items, and do not change an id after a student has started a test.

The pre-test and the post-test use the same question ids. Each attempt stores a shuffle seed plus the question order and the option order, so the order can be rebuilt. A student can submit the pre-test once and the post-test once. The post-test stays locked until the pre-test is submitted. Practice can be repeated, by topic or across all topics.

Every answer is stored with the original choice index, whether it was correct, the start time, the submit time, and the duration. The duration is submit time minus start time, so it includes time spent away from the page. Pre-test and post-test results show a neutral “submitted” screen with no score and no answers. Practice shows the score only, not the correct options. Explanations stay in the server answer key; they are not sent to the browser.

## Activity log (phase 4)

A consented student sends a small batch of events to `POST /api/events`. The browser keeps the batch in `localStorage` until the server accepts it. If the server is down, the lab still works and the batch is sent later. Events are stored with the anonymous participant ID. A repeated event id is ignored, so a retry does not double-count.

The logged actions are: module opened, module closed, active time on a module, element selected, reaction run, projectile launch (angle, speed, and gravity), organ clicked, and body system selected. Active time is sent in slices. A slice is recorded only while the tab is visible and the student has used the page in the last 60 seconds. A background tab does not add time. The quiz clock is different: it still includes time away from the page.

The timed pages are the reaction lab, biology, physics, and the textbook page (`study-materials`). Textbook time is how the control group’s study time is counted. Browsing the periodic table is not timed; choosing an element is an event. The researcher dashboard shows the summed active time for each participant and module. It does not show names.

## Survey (phase 5)

The survey opens after the post-test is submitted. Each student can submit it once. Submitting it marks that participant completed.

The lab group answers the ten System Usability Scale statements (Brooke, 1996), three extra statements about engagement, confidence, and perceived learning, and up to three optional comments. The server turns the ten scale answers into the standard 0–100 score. Odd-numbered statements contribute the answer minus 1. Even-numbered statements contribute 5 minus the answer. Those ten contributions are multiplied by 2.5. The extra statements are stored and are not part of the score. The student sees a thank-you screen, not the number.

The textbook group answers four statements about the written materials and one optional comment. That form has no usability score. Both groups finish the study by sending their own form.

The wording lives in `content/survey.json`. You can edit a prompt, but do not change the question ids, and do not reword the ten usability statements, or the score is no longer the published scale. The researcher dashboard shows the score, or “Feedback sent” for the textbook group. It does not show comments, because a comment might contain a name. The comments stay in the database for the export.

## Export and summary (phase 6)

The researcher dashboard shows, for each group, the number of students and the mean and sample standard deviation of the pre-test, the post-test, and the gain. Gain is the post score minus the pre score. A mean uses only submitted tests. Practice is left out. The standard deviation needs at least two scores; otherwise the cell shows the mean and the count.

Five downloads are on the same page. They are CSV files and they contain participant IDs, not names or emails:

| File | What it contains |
| --- | --- |
| `pixel-hills-participants.csv` | ID and group |
| `pixel-hills-tests.csv` | Pre score, post score, gain, and durations in milliseconds |
| `pixel-hills-responses.csv` | One row per pre-test or post-test question: the original choice index and whether it was correct |
| `pixel-hills-events.csv` | Active milliseconds by module, and counts of element, reaction, projectile, organ, and system actions |
| `pixel-hills-surveys.csv` | Usability score, the scale answers, and any comments |

A comment that starts with `=` is prefixed with a quote so a spreadsheet does not treat it as a formula. Keep the survey file private.

`scripts/analysis.py` reads the test-score file and prints a normality check, Welch's t-test or a Mann-Whitney U test, and Cohen's d. See `scripts/README.md` for the install and the command.

Edit the wording in `content/consent.json`. Bump `version` when the wording changes so earlier acceptances are no longer enough. Edit `content/study-materials.json` and put images in `public/study-materials/`. Paths must look like `/study-materials/reactions.svg`.

## Offline use (phase 7)

A production build registers `public/sw.js`. The worker caches the app shell and same-origin files (the labs, the Rwanda map, the icons) and never caches `/api`. In development the worker is not registered, so Vite can still refresh the page.

Quiz answers, and the open paper, are written to this browser as the student works. If Submit cannot reach the server, one copy of that attempt is kept in `localStorage`. A refresh without a network still shows that saved paper, or the “do not start this test again” message if Submit was already pressed. Coming back online sends that copy once. A response that says the test was already submitted is treated as success, so a lost reply does not create a second test. The student is told not to start the test again. Activity events already waited in the browser; they now flush as soon as the connection returns.

On a narrow phone the periodic table scrolls sideways so the tiles stay large enough to tap. Map regions and the active body organs can be reached with the keyboard. Focus is drawn with a visible outline, and dim text is lighter on the dark background.

## Deployment

The study server is one Node process and one SQLite file. `docs/DEPLOYMENT.md` covers a VPS, Render, and Railway, including a persistent disk and a SQLite `.backup` while the API is running. Set `HOST=0.0.0.0` on a public host. `SERVE_STATIC=1` serves the built site from the same process. Do not use the development passwords for a real cohort.

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm test`, and `npm run build` on Node 22.

## Architecture (phase 1 to 8)

```
browser (React, port 5194)
  -> /api  proxied by Vite
  -> Express (port 5195)
  -> SQLite file (data/pixel-hills.sqlite)
```

```
shared/domain.ts          user, course, and enrollment types
server/migrations/        numbered SQL files, applied once
server/src/index.ts       starts the API
server/src/seed.ts        development accounts and starter courses
server/src/routes/        auth, courses, enrollments, study, researcher, tests, events, survey, tutor
scripts/                  Python comparison of the exported test scores
content/                  consent text, textbook materials, question banks, and the survey
src/api/client.ts         typed fetch wrapper (cookie is sent, token is not read)
src/data/store.ts         cache the dashboards read; writes go to the API
src/auth/AuthContext.tsx  login, signup, logout, session check
src/i18n/locales/       English UI strings and the machine-drafted Kinyarwanda
src/study/submissionQueue.ts  one queued quiz submit per attempt
public/sw.js            production cache for the app shell; API stays on the network
docs/ARCHITECTURE.md    system overview, data model, API list, study data-flow
docs/ETHICS_AND_DATA.md what is stored, how ids stay anonymous, how to delete a person
docs/DEPLOYMENT.md      host setup and SQLite backup
```

A login request checks the body with zod, compares the password with bcrypt, and sets a signed JWT in an httpOnly cookie named `ph_session`. Later requests load the user from SQLite, so the role is never trusted from the browser. Students cannot create courses. Teachers can delete only their own courses. Researcher accounts can delete any course. Each person can list only their own enrollment rows.

Why these libraries: `better-sqlite3` is a single file database with ordinary SQL, which is easier to explain and back up than an ORM. `bcryptjs` is the bcrypt algorithm in plain JavaScript, so the project does not need a second native build for hashing. `zod` checks every request body. `express-rate-limit` slows repeated login and signup attempts.

## Project structure

```
src/
  components/
    AtomModel/       # reusable animated Bohr-model atom
    Layout/          # top nav + page chrome
  data/
    elements.ts      # all 118 elements (typed)
    reactions.ts     # curated reaction dataset
    store.ts         # dashboard cache over the API
  pages/
    Home.tsx
    Chemistry/       # periodic table, comparison, molecules, balance, pH, titration, reaction lab
    Biology/         # body systems, cells, microscope, DNA, genetics, heart, digestion, health
    Physics/         # motion, gravity, machines, energy, circuits, bills, magnets, waves, sound, optics
server/              # Express API, migrations, seed, tests
shared/domain.ts     # types used by both sides
```

## Roadmap
- Chemistry: the table, comparison, molecule models, balancing, reaction challenges, pH and titration are in the lab.
- Biology: full organ set and additional body layers, zoomable regions.
- Physics: motion, circuits, waves, optics, gravity, machines, energy, household bills, magnets and sound are in the lab.
- Study: the eight planned phases are in place, including the research-path tests, the CI workflow, and the architecture, ethics, and deployment notes.
