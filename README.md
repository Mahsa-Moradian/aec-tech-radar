# Bivio BIM

*Bivio* is Italian for a fork in the road: the site helps you choose what to learn next in BIM.

A sourced radar, reviewed every two weeks, of BIM and AEC technology topics for the Italian market, by Mahsa Moradian.

Live site: https://biviobim.com/

## What it does

Visitors choose their role (BIM modeler ARC/STR/MEP, BIM specialist, coordinator, manager, CDE manager, BIM data manager), their level and their goal. The page then shows:

- the radar of all topics, scored for the target role;
- an overview with the five top topics, grouped when they have equal priority;
- a 9-month roadmap with two skills per phase, mostly in score order (with the radar and the videos under “More detail” in My plan);
- one course to start with for each skill of the plan, with the others behind a button;
- every topic with its verified status, next step and sources;
- “My to-do list”: the plan a visitor saves, on a page of its own, by period, with one tick per skill and “I already know this”, which updates the list;
- the latest review's changes and the full change history.

The plan is calculated in the visitor's browser: role, level, goal, to-do list and saved items stay there. Visits are counted with GoatCounter on every page (the guide pages get the script from `shell()` in `scripts/build-pages.js`), which records the page or tab opened (and a few actions, such as changing the language or starting a road), not the visitor's choices. The feedback form is a Google Form.

The newsletter sign-up is a button to a page hosted by Brevo, one per language (`NEWSLETTER` in `app.js`), so the site itself loads nothing from Brevo. While a link is empty, the section and its privacy text stay hidden in that language.

## My plan and the to-do list

My plan has four tabs for the chosen profile: Plan (`renderPlan`, with the full roadmap as a switch, `planSwitch`), Radar, Courses (`renderCourses`, `ctype`, `renderVideos`: always the steps of the plan in order, 1 to 6; then the visitor can choose free, paid or YouTube; a step without that type says so in its place) and Saved plan (the save box, saved courses and skills; the to-do list `#mine` once a plan is saved). Certificates (`renderCerts`; UNI fees come from `certFees` in `radar.json`, also used by the certificate page) are under Reference, and the tools (`renderTools`, `toolGroups`; every tool needs `kind`: `plugin`, `builtin` or `app`) under At work, both for the chosen role. Old addresses still work (`OLD`). On phones `drawRadar` shows only the six steps with numbers, the other skills as small dots, and no slices.

My plan (`#plan/road`, `renderPlan` in `app.js`) shows the general plan for the chosen profile: three periods, six skills, nothing to tick. “Save my plan” opens the visitor’s own page, the to-do list (`#mine`, `renderMine`): the same skills by period, one tick per skill, and learn, practise and check yourself behind “How to do it”.

The saved plan is kept in the visitor’s browser (`aecRoad` in localStorage): profile, six skills, and 3 for each finished skill (lists from before 26 Dec 2026 can also hold 1 or 2, shown as “started” on the first page). “I already know this” (`setKnown`) is not the same as done: the skill leaves the list, the others move up and the next skill of the plan comes in; “Put it back” undoes it. Apart from that the list never changes by itself: when a review changes the plan for that profile, the visitor sees what changed and chooses to update or keep it. The private link (`#plan/road?r=…&s=…`, unchanged so that old links work) holds the same data and the saved items, and nothing about the person; it is after the `#`, so it is not sent to the server, and it opens the list. If a topic id in `radar.json` is renamed or removed, that skill leaves existing lists.

A finished skill gives a CV line, a piece of work to show and a question to practise: `RESULT` in `app.js` (plus `CV_SENIOR` and `CV_REVIT`), English and Italian, one entry for every topic. A CV line may claim only what “How to do it” asks for, and never says “your”: a result that does has a third and a fourth text for the CV (`ownText`). The questions are written for this site; never present them as questions that employers asked. The line about job adverts uses `jobs.json` (`JOB_ID` in `app.js`).

Until the visitor chooses a profile, presses “See my plan” or saves a plan, the plan is labelled as an example (`isExample` in `app.js`). A saved plan shows one newsletter offer until the visitor answers it (`aecNews` in localStorage); the click is counted as `newsletter-road-en` or `newsletter-road-it`.

The course to start with (`bestCourse` in `app.js`) is the item with the skill's id in `"startFor"` in `radar.json` (a course, or a free guide), otherwise the first free one in the course order, otherwise the first of the list. A course with `"examPrep": true` is first only for the UNI 11337 goal at mid and senior level; juniors never start with it, and junior coordinators, BIM managers and CDE managers, who cannot take that exam yet, do not see it; without that goal it is not suggested in the plan. Set `"notFirst": true` on a course in `radar.json` that needs another skill first, such as Python: it stays in the list, but it is not the first choice when there is another course.

The first page, My plan and the to-do list take the first course from the same place: skill number 1 of the plan and its `bestCourse`. For seniors, entry-level courses (`juniorStart`, or a `level` that begins with Entry, Basics or Level 1) are not first when there is another one, and `"startForSenior"` marks a better start (also a `notFirst` course: seniors usually know the skill it needs). Above a senior’s plan, `renderStandards` shows the `nextCheck` texts of ISO 19650, UNI 11337 and art. 43: keep them up to date.

The buttons of the beginner and consultant pages link to `#plan/road?p=mod-arc.junior` and open that plan directly. The choice is saved, but never over an earlier one (`presetForm` in `app.js`). The older links `#start?r=…` still fill in the form. The goal “Start working in BIM” is offered to juniors in the modeler and specialist roles; it gives the same plan as “current role”.

## What changed since the last visit

A returning visitor sees on My plan (or on the to-do list, once the plan is saved), and in one line on the first page, the news added since the visit before: entries of `changes`, items of `italyNow`, tools and a new job-advert count. `aecVisit` in localStorage keeps the time of the last load and short codes of the news that was on the site then; nothing is sent. Loads within 8 hours are one visit. First come the skills of the road or plan, then other skills worth learning in the role, then news for the role.

Every new entry in `changes` needs `topics`: the ids of the skills it affects, or an empty list. If it changes whole plans, add `roles` (`"all"` or a list such as `["coord","mgr"]`). An entry without skills is a note about the site itself: it appears only in the latest review, never in the visitor's news. The news is one folded line after the plan or the list; the link on the first page opens it.

## Videos

`videos` in `radar.json`: fewer and good is better than one for every step. Add a video only when its page (description, chapters, date) or its publisher's page was read and it covers the step. `length`, `published`, `teaches` (with `it.teaches`) and `stats` (`[views, likes]` on the `checked` date) come from there; leave out what was not read. Never write that a video was watched. A step without a good video shows a YouTube search (`ytSearch`).

## At work: problems and tools

“Problems at work” (`problems` in `radar.json`, `renderProblems` in `app.js`) starts from a problem that people meet in their role: why it matters, steps that need no purchase, the Italian rule when there is a source for it, and what can help. `disc` is empty for every discipline; `sys` (`hvac`, `plumb`, `elec`) narrows an MEP problem. `roles` (`spec`, `coord`, `mgr`, `cde`, `dm`) names the roles that are not tied to one discipline; tools use it too. The visitor’s own role comes first, and the validator asks for at least two problems per role. The menu name is “At work”; the addresses stay `#new/…`. Write problems as general ones, never about a person or a company.

Tools (`tools`) come from makers anywhere in the world and from open projects. Each needs `price` (`free`, `paid`, `inc` for included in the software, `unknown`) and, unless Autodesk makes it, `basis`: what the choice rests on, such as the maker, reviews or regular versions. Nobody installs or tests the tools for this site, so never write that one was tested. Before adding one, check the supported versions, the licence and the date of the last version; leave out projects without recent versions or a clear licence. `repo` is the address on GitHub. Review both lists every two weeks and remove what is no longer maintained.

## Scoring

Score = 3 × Role value + Job demand + Legal weight + Settled − Time + Level. It ranks the skills outside the plan; it does not choose the plan (see “Plans” below).

- Role value (1–5): how much the topic matters for the target role (author's judgment, one weight per role). For the data goal: two thirds BIM data manager, one third current role.
- Job demand (1–5): only Italian job ads count, checked by `scripts/validate-radar.js` through the field `demandBasis`. 5: half or more of the sampled ads. 4: a quarter to half. 3: 10–25%, or two ads for a single-discipline skill (`disc`). 2: fewer ads, or not counted in the sample (`unmeasured`). 1: no ads or no evidence.
- Legal weight (`legal`): `law` +2 when Italian public-works law requires or names it, `docs` +1 for official documents or adopted standards, `none` 0.
- Settled: Standard or Established +3, Emerging +2, Experimental 0.
- Time: Low 0, Medium −1, High −2.
- Level: points by category and level (`LEVEL_ADJ`, `LEVEL_ADJ_ID` in `app.js`).
- Plans: `PATHS` in `app.js` has one path of six skills per role, level and goal, in study order. The profession decides it (UNI 11337-7 tasks for four roles, the author's judgement for the rest); job adverts do not. The first four steps are “Learn now”, the other two “Learn later”. A known skill is replaced by the other steps of the same role and level, then AutoCAD (modelers), then the best scores. `REASON` holds the reason shown for each step.
- “Check what changed” (`Check`): ISO 19650, UNI 11337 and art. 43 for senior coordinators, BIM managers and CDE managers, except for the UNI 11337 goal. They stay out of the roadmap.
- BIM manager and BIM data manager: the goal “next role” is not offered; BIM data manager: the goal “BIM data” is not offered either.
- One-line definitions: `DEF` in `app.js` (English and Italian), one for every topic, and the same in a few words in `DEF_SHORT` (62 characters at most), shown under the skill’s name. First steps for seniors: `nextSenior` in `radar.json`. Skills that are already the daily work of a senior have their own exercise, result and test in `SENIOR_TEXT` in `app.js`, and the mid level in `MID_TEXT`; `npm run check` fails if one repeats a lower level. `startForMid` in `radar.json` marks a better first course for the mid level, as `startForSenior` does for seniors.
- `scripts/check-plans.js` (part of `npm run check`) builds every plan and stops if a “Learn now” skill is missing from its roadmap or comes before one it needs.
- Prerequisites: `needs` (moves in front in the roadmap) and `helps` (text only) in `radar.json`; the author's judgement.
- `KNOW` in `app.js`: one practical test per skill (English and Italian), shown on the cards and before “I already know this”; `MEP_SYS`: the exercises for each MEP system. Both are the author's judgement.
- Verdict outside the plan: Learn later ≥ 13, Watch 7–12, Ignore ≤ 6.
- Equal scores: stronger evidence, shorter time, higher role value, then alphabetical order (English name).
- `only` in a topic or a course limits it to some roles. `DISC_TEXT` in `app.js` gives a shared skill its own exercise, result, test, question and reason for architecture, structures and MEP, and `ROLE_TEXT` does it for coordinator, manager, CDE manager and data manager; `npm run check` fails when two disciplines share a result for Revit, QA/QC, clash, IFC or Dynamo. A BIM specialist can choose a discipline (`SPEC_PATHS`). Junior modelers of architecture and structures have their own Revit exercise (`REVIT_DISC`), MEP modelers one per system (`MEP_SYS`); MEP juniors can tick that they already model in Revit.

The full method, with every rule for goals and levels, is on the site under Reference → How verdicts are decided.

## Files

| File | What it is |
|---|---|
| `index.html` | Page layout and design |
| `app.js` | Scoring, roadmap and rendering logic |
| `radar.json` | The data: topics, facts, sources, role weights and change history |
| `game.js` | The optional game “Promoted!” |
| `scripts/build-pages.js` | Builds the static guide pages (English and Italian) and `sitemap.xml` from `radar.json` |
| `scripts/consulting-page.js` | Text and layout of the page about the BIM consultant (`bim-consultant-italy/`, `it/consulente-bim/`), English and Italian. If the law part of the `infoplans` or `bimorg` status in `radar.json` changes, the build stops until its texts are read again (`LAW_CHECKED`) |
| `scripts/certificate-page.js` | Text and the three questions of “Which BIM certificate is right for you?” (`which-bim-certificate/`, `it/quale-certificazione-bim/`), English and Italian. Read the fees, languages and experience rules again at each review (`CHECKED`) |
| `scripts/beginner-page.js` | Text and layout of the page for people who do not know BIM yet (`what-is-bim/`, `it/cos-e-il-bim/`), English and Italian. If the art. 43 status in `radar.json` changes, the build stops until its law texts are read again (`LAW_CHECKED`) |
| `scripts/quality/` | Checks to run by hand before publishing (they need Playwright, so they are not part of `npm run check`): `pages.js` (errors, links, layout, accessibility), `visitor.js` (uses the site as a visitor), `content.js` (English against Italian, the content rules, what is out of date), `pictures.js` (sheets of pictures to look at) |
| `404.html` | The page for an address that does not exist, English and Italian |
| `scripts/italian-home.js` | Builds the Italian home page `it/index.html` from `index.html` and the Italian texts in `app.js` (used by `build-pages.js`) |
| `scripts/pages-it.json` | Short “what it is” intros (English and Italian) and Italian text for the guide pages |
| `scripts/pages-dates.json` | Generated: the date each guide page's content last changed, used for the sitemap |
| `jobs.json` | Generated by `scripts/build-jobs.py`: the counts behind “What Italian BIM employers ask for”, with a history of earlier updates |
| `scripts/build-jobs.py` | Turns the job-advert register (Excel, not in this repository) into `jobs.json`; the counting rules are at the top of the file |
| `og-image.png` | Preview image for links shared on LinkedIn and other sites |
| `it/index.html`, `iso-19650/`, `it/…` and the other guide folders, `sitemap.xml` | Generated by `scripts/build-pages.js`; do not edit by hand |

## Update (every two weeks, on the 1st and 15th)

1. Research the past 14 days by area: standards and regulation, openBIM, data and automation, cloud data and AI, Italian job market.
2. For each topic, change the row only if something changed that a BIM data manager should act on (new version, standard stage, law change, real adoption evidence, clear change in demand).
3. Update `status`, `sources`, `sourceDate` and `reviewed` for that topic, and add an entry to `changes`.
4. A fix to an older fact is a correction, logged with kind `Correction`.
5. Set `lastReview` to the review date.
6. Every new or changed English text in `radar.json` (tools, Italy now, changes, skill `status`, course `notes`, video `note`, `jobSample`) needs its Italian text in the item's `it` object. `node scripts/validate-radar.js` stops if one is missing or out of date, and prints the new `it.src` value.
   Then run `node scripts/build-pages.js` to rebuild the guide pages, the Italian home page and `sitemap.xml`. Run it also after any change to `index.html` or `app.js`. If it stops because an English status or next step changed, update that topic's Italian text and `srcHash` in `scripts/pages-it.json`, then run it again.
7. Upload `radar.json` and the rebuilt pages together.

### Job-advert page (every second Monday)

1. `python3 scripts/build-jobs.py REGISTER.xlsx --date YYYY-MM-DD` (needs `openpyxl`). It stops on a value it does not understand: correct the register, do not guess. The columns `English`, `Italian` and `Advert written in` give the sentence on languages; without them, or when fewer than 75% of the adverts were checked, the page leaves it out.
2. `node scripts/build-pages.js`, then `npm run check`.

The scores use a dated copy of these counts: `jobSample` in `radar.json` (`date`, `n`, `counts`, `of` for skills not checked in every advert, `jobIds` for the names in `jobs.json`). A new `jobs.json` does not change the scores. To move the scores to a new count, copy it into `jobSample`, correct `demand` where the check asks for it, compare all plans before and after, and get approval first. Always show the number of adverts and the dates, and do not call a difference between two updates a trend.

Rules: never invent news, dates, versions or figures; write "not verified" when a fact cannot be checked. Facts and judgments stay separate.

## Data check

`scripts/validate-radar.js` checks `radar.json` before it goes live: required fields, allowed values, role weights from 1 to 5, https sources, dates, course topics and tool fields. It warns about topics with only one source or weak evidence. GitHub Actions runs it on every commit (`.github/workflows/check.yml`) and publishes `main` only if every check passes. This needs Settings → Pages → Source set to “GitHub Actions”; with “Deploy from a branch”, GitHub publishes without waiting for the checks. `npm run check` also fails if the guide pages are out of date. Locally: `npm run check` (Node.js 20 or newer).
